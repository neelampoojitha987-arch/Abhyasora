ABHYASORA BACKEND FILES

Files to upload to the ROOT of your GitHub repository:
- server.js
- package.json

Do NOT upload your Gemini API key into GitHub.
On Render, add it as an Environment Variable:
KEY: GEMINI_API_KEY
VALUE: your private Gemini API key

Render settings:
- Runtime: Node
- Build command: npm install
- Start command: npm start
- Root directory: leave blank

The backend endpoints are /api/questions, /api/followup, and /api/evaluate.
