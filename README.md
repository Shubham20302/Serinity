# 🧠 Serenity - AI Mental Health Companion

An intelligent, empathetic AI companion providing mental health support, mood tracking, crisis detection, and personalized wellness interventions.

## 🎯 Features

1. **AI Emotional Companion** - Conversational AI with empathetic responses
2. **AI Mood Detection Engine** - Automatic emotional state classification
3. **Mental Health Risk Detection** - Crisis detection with emergency support
4. **AI Daily Mood Journal** - Reflections with AI-powered insights
5. **Mood Analytics Dashboard** - Beautiful data visualizations
6. **AI Guided Meditation Generator** - Personalized meditation scripts
7. **Anonymous Safe Community** - AI-moderated peer support
8. **Voice Therapy Mode** - Hands-free interaction
9. **AI Burnout Predictor** - Student-focused burnout prevention
10. **AI Positive Message Generator** - Daily motivational messages

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS, Framer Motion, Recharts
- **Backend**: FastAPI (Python)
- **AI/ML**: Google Gemini API
- **Database**: MongoDB
- **Auth**: NextAuth.js
- **Voice**: Web Speech API

## 🚀 Quick Start

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Add your GEMINI_API_KEY to .env
uvicorn main:app --reload
```

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
# Add your API URL to .env.local
npm run dev
```

## 📁 Project Structure

```
innerve_hackathon/
├── backend/          # FastAPI backend
│   ├── main.py       # Main application
│   ├── models/       # Database models
│   ├── services/     # Business logic
│   └── utils/        # Helper functions
├── frontend/         # Next.js frontend
│   ├── app/          # App router
│   ├── components/   # React components
│   └── lib/          # Utilities
└── README.md
```

## 🔐 Environment Variables

### Backend (.env)
```
GEMINI_API_KEY=your_gemini_api_key
MONGODB_URL=your_mongodb_connection_string
SECRET_KEY=your_secret_key
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXTAUTH_SECRET=your_nextauth_secret
```

## 📊 API Endpoints

- `POST /api/chat` - Send message, get AI response
- `POST /api/analyze-mood` - Analyze emotional state
- `GET /api/mood-history` - Get mood timeline
- `POST /api/journal` - Save journal entry
- `POST /api/meditation` - Generate meditation script
- `POST /api/community/post` - Create anonymous post
- `POST /api/burnout/predict` - Predict burnout risk
- `GET /api/daily-message` - Get daily positive message

## 🛡️ Safety & Ethics

- AI is not a replacement for professional mental health care
- Crisis detection with immediate helpline display
- Data encryption and privacy protection
- Anonymous community with AI moderation
- Age-appropriate content filtering

## 🇮🇳 Crisis Helplines (India)

- **AASRA**: +91-9820466726
- **iCall**: +91-9152987821
- **Snehi**: +91-22-27546669
- **Vandrevala Foundation**: 1860-2662-345

## 📝 License

MIT License - Built for Innerve Hackathon 2026
