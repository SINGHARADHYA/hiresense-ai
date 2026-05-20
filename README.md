# 🎯 HireSense AI

> AI-Powered Recruitment Platform with Smart Resume Analysis, Job Matching & Interactive Interview Arena

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18+-61DAFB?logo=react&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?logo=postgresql&logoColor=white)
![Gemini](https://img.shields.io/badge/Google-Gemini_AI-4285F4?logo=google&logoColor=white)

## ✨ Features

### 👤 For Candidates
- **📄 AI Resume Analysis** — Upload resumes for ATS scoring, skill extraction & improvement suggestions
- **🔍 Smart Job Matching** — AI-powered job recommendations based on your skills
- **🎯 AI Interview Arena** — Practice interviews in 3 modes:
  - 💬 **Text Interview** — Type answers, get real-time AI feedback
  - 📝 **MCQ Quiz** — Multiple choice knowledge assessment
  - 🎥 **Video Interview** — Live webcam with speech-to-text recognition

### 🏢 For Recruiters
- **📋 Job Posting** — Create and manage job listings
- **👥 Applicant Tracking** — Review applications with AI-generated candidate summaries
- **📊 Dashboard Analytics** — Track hiring pipeline and metrics

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + Vite |
| **Backend** | Node.js + Express |
| **Database** | PostgreSQL (Supabase) |
| **ORM** | Prisma |
| **AI** | Google Gemini 2.0 Flash |
| **Auth** | JWT + bcrypt |
| **Speech** | Web Speech API |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Supabase account (free tier works)
- Gemini API key ([get one here](https://aistudio.google.com/apikey))

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/hiresense-ai.git
cd hiresense-ai
```

### 2. Setup Backend
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your credentials
npx prisma generate
npx prisma db push
```

### 3. Setup Frontend
```bash
cd client
npm install
```

### 4. Run Development
```bash
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
cd client && npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5001

## 📁 Project Structure

```
hiresense-ai/
├── client/                 # React + Vite Frontend
│   ├── src/
│   │   ├── pages/          # All page components
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # Auth, Theme, Toast contexts
│   │   └── services/       # API client & services
│   └── index.html
├── server/                 # Node.js + Express Backend
│   ├── config/             # Database & env configuration
│   ├── controllers/        # Route handlers
│   ├── middleware/          # Auth, upload, error handling
│   ├── prisma/             # Database schema & seeds
│   ├── routes/             # API route definitions
│   └── utils/              # AI services & helpers
└── README.md
```

## 🔐 Environment Variables

### Server (`server/.env`)
```env
PORT=5001
NODE_ENV=development
CLIENT_URL=http://localhost:5173
JWT_SECRET=your-secret-key
DATABASE_URL=your-supabase-connection-string
DIRECT_URL=your-supabase-direct-connection
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-supabase-key
GEMINI_API_KEY=your-gemini-api-key
```

### Client (`client/.env`)
```env
VITE_API_URL=http://localhost:5001/api
```

## 📜 License

MIT © Aradhya Singh
