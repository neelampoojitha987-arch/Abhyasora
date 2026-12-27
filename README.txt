ABHYASORA backend starter

Files:
- server.js
- package.json

Render settings:
- Language: Node
- Build Command: npm install
- Start Command: npm start
- Instance: Free ($0/month), if available on your account

After deploying, add this Environment Variable in Render:
- Key: GEMINI_API_KEY
- Value: your Gemini API key (keep it private; never commit it to GitHub)

Optional:
- GEMINI_MODEL = gemini-3.8-flash

Endpoints:
- GET /
- POST /api/questions
- POST /api/followup
- POST /api/evaluate

Do not add your API key to any file in this ZIP or to GitHub.
