# StudyBuddy — AI-Powered Education Assistant

A full-stack AI-powered study app with chat, PDF summarizer, focus timer, virtual classroom with video calling, to-do list, progress tracking, and timetable planner.

---

## Tech Stack
- **Frontend:** React, Chart.js
- **Backend:** Node.js, Express, Socket.io
- **Database:** MongoDB
- **Auth:** JWT
- **AI:** OpenAI GPT-3.5
- **Video:** WebRTC + Socket.io signaling
- **File Upload:** Multer + pdf-parse

---

## Folder Structure

```
studybuddy/
├── backend/
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API routes
│   ├── middleware/       # JWT auth
│   ├── server.js        # Main server + Socket.io
│   └── .env.example
└── frontend/
    ├── public/
    └── src/
        ├── components/  # Feature panels
        ├── context/     # Auth context
        ├── pages/       # Login, Register, Dashboard
        └── App.js
```

---

## Setup Instructions

### Step 1 — Install MongoDB
- Download from https://www.mongodb.com/try/download/community
- Start MongoDB: `mongod` (or it may run automatically)

### Step 2 — Set up the Backend

```bash
cd studybuddy/backend
npm install
cp .env.example .env
```

Edit `.env` and fill in:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/studybuddy
JWT_SECRET=any_random_secret_string_here
OPENAI_API_KEY=sk-your-openai-key-here
CLIENT_URL=http://localhost:3000
```

Get your OpenAI key at: https://platform.openai.com/api-keys

Start the backend:
```bash
npm run dev
```

You should see:
```
MongoDB connected
Server running on port 5000
```

### Step 3 — Set up the Frontend

Open a new terminal:
```bash
cd studybuddy/frontend
npm install
cp .env.example .env
npm start
```

The app opens at http://localhost:3000

---

## Features

| Feature | Status |
|---|---|
| JWT Login / Register | ✅ |
| AI Chat (OpenAI) | ✅ |
| Chat history saved to DB | ✅ |
| Voice input (speech-to-text) | ✅ |
| Text-to-speech responses | ✅ |
| PDF Upload + AI Summary | ✅ |
| YouTube / URL Summarizer | ✅ |
| Focus Timer (Pomodoro) | ✅ |
| Social media blocker UI | ✅ |
| Browser notifications | ✅ |
| To-do List (DB synced) | ✅ |
| Progress tracking + charts | ✅ |
| Points / reward system | ✅ |
| Weekly timetable planner | ✅ |
| Virtual Classroom (WebRTC) | ✅ |
| Room-based video calling | ✅ |
| Real-time room chat | ✅ |
| Shareable room links | ✅ |
| Dark mode / Light mode | ✅ |
| Responsive design | ✅ |

---

## API Endpoints

```
POST   /api/auth/register     Register user
POST   /api/auth/login        Login
GET    /api/auth/me           Get current user
POST   /api/auth/points       Add points

POST   /api/chat/ask          Ask AI a question
GET    /api/chat/history      Get chat history
POST   /api/chat/summarize-url  Summarize URL

POST   /api/pdf/summarize     Upload + summarize PDF

GET    /api/todos             Get todos
POST   /api/todos             Create todo
PATCH  /api/todos/:id         Update todo
DELETE /api/todos/:id         Delete todo

GET    /api/progress          Get progress data
POST   /api/progress/log      Log study session

GET    /api/timetable         Get timetable
POST   /api/timetable         Save timetable
```

---

## Socket.io Events (Classroom)

```
join-room       Join a classroom room
chat-message    Send a message
offer           WebRTC offer
answer          WebRTC answer
ice-candidate   ICE candidate exchange
```

---

## Troubleshooting

**MongoDB not connecting?**
- Make sure MongoDB is running: `mongod`
- Or use MongoDB Atlas (cloud): replace MONGO_URI with your Atlas connection string

**OpenAI not working?**
- Check your API key is valid and has credits
- The app will show a friendly error message if the key is missing

**Camera not working in classroom?**
- Make sure you allow camera/mic permissions in the browser
- Use HTTPS in production (WebRTC requires it)

**npm install fails?**
- Make sure Node.js v16+ is installed: `node --version`

---

## Hackathon Tips
- Run both backend and frontend simultaneously (two terminal windows)
- For demo: pre-register an account and have a sample PDF ready
- The virtual classroom works best with two different browser windows/tabs
- Points accumulate as you use the app — show this in your demo!
