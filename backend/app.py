from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
import google.generativeai as genai
from google.generativeai import GenerativeModel
from github import Github
from slack_sdk import WebClient
from slack_sdk.errors import SlackApiError
import os
import json
import pdfplumber
import docx
import re
from urllib.parse import urlparse

# --- Load environment variables ---
load_dotenv()

# --- Initialize Flask ---
app = Flask(__name__)
CORS(app)

# --- Configure Gemini API ---
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise ValueError("❌ GEMINI_API_KEY not set in .env file")
genai.configure(api_key=GEMINI_API_KEY)
gemini_model = GenerativeModel("gemini-1.5-flash")

# --- Configure GitHub API ---
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")
if not GITHUB_TOKEN:
    raise ValueError("❌ GITHUB_TOKEN not set in .env file")
gh = Github(GITHUB_TOKEN)

# --- Configure Slack API ---
SLACK_TOKEN = os.getenv("SLACK_TOKEN")
if not SLACK_TOKEN:
    raise ValueError("❌ SLACK_TOKEN not set in .env file")
slack_client = WebClient(token=SLACK_TOKEN)

# --- In-memory user store ---
users = {}  # {user_id: {"skills": [], "points": 0, "progress": [], "approved_bugs": []}}

class RealGithubTools:
    def get_issues(self, repo_name=None, state="open", labels=None):
        """Fetch issues from GitHub repo(s)."""
        repos = [repo_name] if repo_name else ["portiaAI/portia-sdk-python", "portiaAI/portia-agent-examples"]
        all_issues = []
        for r in repos:
            repo = gh.get_repo(r)
            issues = repo.get_issues(state=state)
            for issue in issues:
                all_issues.append({
                    "id": issue.id,
                    "title": issue.title,
                    "labels": [label.name for label in issue.labels],
                    "repo": repo.full_name
                })
        return all_issues

class RealSlackTools:
    def post_message(self, channel, text):
        try:
            slack_client.chat_postMessage(channel=channel, text=text)
        except SlackApiError as e:
            print(f"[Slack Error] {e.response['error']}")

class Portia:
    tools = type("tools", (), {})()

portia = Portia()
portia.tools.github = RealGithubTools()
portia.tools.slack = RealSlackTools()

# --- Resume parsing ---
def parse_resume(file):
    filename = file.filename
    skills = []
    if filename.endswith('.pdf'):
        with pdfplumber.open(file) as pdf:
            text = "".join(page.extract_text() or "" for page in pdf.pages)
    elif filename.endswith('.docx'):
        doc = docx.Document(file)
        text = "".join(paragraph.text for paragraph in doc.paragraphs)
    else:
        return []
    # Simple skill extraction (extend with Gemini for better parsing)
    common_skills = ["JavaScript", "Python", "React", "Flask", "Node.js", "Java", "C++"]
    for skill in common_skills:
        if re.search(r'\b' + re.escape(skill) + r'\b', text, re.IGNORECASE):
            skills.append(skill)
    return skills

# --- Gemini-powered bug matching ---
def match_bugs_to_skills(bugs, skills):
    prompt = f"""
    You are an AI assistant for a bug bounty platform. 
    Given a list of GitHub bugs and user skills, match bugs to skills 
    and suggest a bounty reward ($10-$100 based on severity). 
    Return a JSON array of matched bugs with id, title, repo, severity, reward, and matched_skills.

    Bugs: {bugs}
    Skills: {skills}
    """
    try:
        response = gemini_model.generate_content(prompt)
        response_text = response.text.strip("```json\n").strip("```")
        return json.loads(response_text)
    except Exception as e:
        print(f"[Gemini Error] {e} — using fallback data")
        return [
            {"id": bug["id"], "title": bug["title"], "repo": bug["repo"], "severity": "Medium",
             "reward": "$30", "matched_skills": skills} for bug in bugs
        ]

# --- Main agent ---
def run_crowd_fix_agent(user_id):
    user = users.get(user_id, {"skills": ["JavaScript", "Python"], "points": 0, "progress": [], "approved_bugs": []})
    bugs = portia.tools.github.get_issues()
    matched_bugs = match_bugs_to_skills(bugs, user["skills"])
    if matched_bugs:
        portia.tools.slack.post_message("hackathon-channel", f"Approve bounty for {matched_bugs[0]['title']}?")
    progress = user["progress"] + ["Fetched bugs", "Matched to skills"]
    if matched_bugs:
        progress.append(f"Approved: {matched_bugs[0]['title']}")
    return {"skills": user["skills"], "bugs": matched_bugs, "progress": progress, "points": user["points"]}

# --- Flask endpoints ---
@app.route("/api/healthz")
def health():
    return jsonify({"ok": True})

@app.route("/api/upload_resume", methods=["POST"])
def upload_resume():
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400
    file = request.files["file"]
    user_id = request.form.get("user_id", "default_user")
    skills = parse_resume(file)
    if not skills:
        skills = ["JavaScript", "Python"]  # Fallback
    users[user_id] = users.get(user_id, {"points": 0, "progress": [], "approved_bugs": []})
    users[user_id]["skills"] = skills
    return jsonify({"skills": skills}), 200

@app.route("/api/data", methods=["GET"])
def get_data():
    user_id = request.args.get("user_id", "default_user")
    return jsonify(run_crowd_fix_agent(user_id))

@app.route("/api/approve/<int:bug_id>", methods=["POST"])
def approve_bug(bug_id):
    user_id = request.form.get("user_id", "default_user")
    proof_of_work = request.form.get("proof_of_work", "")
    # Basic URL validation
    if not proof_of_work.startswith("https://github.com"):
        return jsonify({"error": "Invalid proof of work URL"}), 400
    data = run_crowd_fix_agent(user_id)
    for bug in data["bugs"]:
        if bug["id"] == bug_id:
            data["progress"].append(f"Approved: {bug['title']}")
            points = int(bug["reward"].replace("$", "")) + (5 if bug["severity"] == "High" else 0)
            users[user_id]["points"] = users.get(user_id, {"points": 0})["points"] + points
            users[user_id]["progress"] = data["progress"]
            users[user_id]["approved_bugs"].append(bug_id)
            portia.tools.slack.post_message("hackathon-channel", f"Bounty approved for {bug['title']}!")
            break
    return jsonify({"message": f"Bug {bug_id} approved!", "progress": data["progress"], "points": users[user_id]["points"]})

@app.route("/api/leaderboard")
def leaderboard():
    leaderboard_data = [
        {"user_id": user_id, "skills": data["skills"], "points": data["points"],
         "badges": ["First PR Merged"] if data["approved_bugs"] else []}
        for user_id, data in users.items()
    ]
    leaderboard_data.sort(key=lambda x: x["points"], reverse=True)
    return jsonify(leaderboard_data)

# --- Run Flask ---
if __name__ == "__main__":
    print("🚀 Backend running on http://127.0.0.1:5000")
    app.run(port=5000, debug=False)  # Debug off to avoid restart loop