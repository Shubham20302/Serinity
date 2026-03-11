"""
Serenity - AI Mental Health Companion Backend
FastAPI application with Gemini AI integration
"""

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
import google.generativeai as genai
from motor.motor_asyncio import AsyncIOMotorClient
import json
import re

load_dotenv()

# Initialize FastAPI
app = FastAPI(
    title="Serenity API",
    description="AI Mental Health Companion Backend",
    version="1.0.0"
)

# CORS middleware
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:3000"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('models/gemini-2.5-flash')
else:
    model = None
    print("Warning: GEMINI_API_KEY not found. AI features will not work.")

# MongoDB connection
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
# Use short timeouts so the app works even without MongoDB running
client = AsyncIOMotorClient(
    MONGODB_URL, 
    serverSelectionTimeoutMS=100,  # 100ms timeout
    connectTimeoutMS=100,
    socketTimeoutMS=100
)
db = client.serenity_db

# Pydantic Models
class ChatMessage(BaseModel):
    message: str
    user_id: Optional[str] = "anonymous"
    conversation_history: Optional[List[Dict]] = []

class MoodAnalysisRequest(BaseModel):
    text: str
    user_id: Optional[str] = "anonymous"

class JournalEntry(BaseModel):
    user_id: str = "anonymous"
    content: str
    title: Optional[str] = "Untitled"

class CommunityPost(BaseModel):
    content: str
    user_id: Optional[str] = "anonymous"

class BurnoutData(BaseModel):
    study_hours: float
    sleep_hours: float
    assignments_pending: int
    has_extracurriculars: bool
    user_id: Optional[str] = "anonymous"

class MoodData(BaseModel):
    emotion: str
    stress_level: int
    confidence: float
    timestamp: datetime

class UserLogin(BaseModel):
    username: str
    password: str

class UserRegister(BaseModel):
    username: str
    password: str
    email: Optional[str] = None

# AI Service Functions
async def call_gemini(prompt: str, temperature: float = 0.7) -> str:
    """Call Gemini API with error handling"""
    if not model:
        raise HTTPException(status_code=500, detail="Gemini API not configured")
    
    try:
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                temperature=temperature,
                max_output_tokens=1024,
            )
        )
        return response.text
    except Exception as e:
        error_msg = str(e)
        print(f"Gemini API error: {e}")
        
        # Handle quota exceeded error
        if "429" in error_msg or "quota" in error_msg.lower() or "rate limit" in error_msg.lower():
            raise HTTPException(
                status_code=429, 
                detail="API quota exceeded. The free tier allows 20 requests per day. Please try again tomorrow or upgrade your API plan at https://ai.google.dev/pricing"
            )
        
        # Handle other errors
        raise HTTPException(status_code=500, detail=f"AI service error: {error_msg[:200]}")

def extract_json(text: str) -> dict:
    """Extract JSON from AI response"""
    try:
        # Try to find JSON in response
        json_match = re.search(r'\{.*\}', text, re.DOTALL)
        if json_match:
            return json.loads(json_match.group())
        return json.loads(text)
    except:
        # Return default structure if parsing fails
        return {}

# Crisis Detection Keywords
CRISIS_KEYWORDS = [
    'suicide', 'kill myself', 'end my life', 'want to die', 'no reason to live',
    'self harm', 'hurt myself', 'cut myself', 'overdose', 'jump off'
]

async def detect_risk(message: str) -> Dict:
    """Detect mental health crisis using AI and keyword matching"""
    message_lower = message.lower()
    
    # Quick keyword check
    keyword_risk = any(keyword in message_lower for keyword in CRISIS_KEYWORDS)
    
    # AI-based risk detection for more nuanced cases
    prompt = f"""You are a safety monitor for a mental health app. Analyze this message for ANY signs of:
- Suicidal ideation or intent
- Self-harm thoughts or plans
- Severe hopelessness or despair
- Immediate danger to self

Message: "{message}"

Respond ONLY with valid JSON in this exact format:
{{"risk": true/false, "severity": "none/low/medium/high", "reason": "brief explanation"}}
"""
    
    try:
        response = await call_gemini(prompt, temperature=0.3)
        ai_result = extract_json(response)
        
        is_risk = ai_result.get('risk', False) or keyword_risk
        severity = ai_result.get('severity', 'low' if keyword_risk else 'none')
        reason = ai_result.get('reason', 'Keyword match detected' if keyword_risk else '')
        
        helplines = None
        if is_risk:
            helplines = [
                {"name": "AASRA", "number": "+91-9820466726", "hours": "24/7"},
                {"name": "iCall", "number": "+91-9152987821", "hours": "Mon-Sat, 8 AM - 10 PM"},
                {"name": "Vandrevala Foundation", "number": "1860-2662-345", "hours": "24/7"},
                {"name": "Snehi", "number": "+91-22-27546669", "hours": "24/7"}
            ]
        
        return {
            "risk_detected": is_risk,
            "severity": severity,
            "reason": reason,
            "helplines": helplines
        }
    except Exception as e:
        print(f"Risk detection error: {e}")
        # Fallback to keyword-based detection
        return {
            "risk_detected": keyword_risk,
            "severity": "high" if keyword_risk else "none",
            "reason": "Keyword-based detection",
            "helplines": helplines if keyword_risk else None
        }

async def analyze_mood(text: str) -> Dict:
    """Analyze mood from text using Gemini"""
    prompt = f"""Analyze the emotional content of this message and return ONLY valid JSON.

Message: "{text}"

Return this exact JSON structure:
{{
  "emotion": "one of: Happy, Sad, Anxious, Angry, Calm, Stressed, Hopeful, Lonely, Grateful, Neutral",
  "stress_level": 0-10,
  "confidence": 0.0-1.0,
  "sentiment": "positive/negative/neutral"
}}
"""
    
    try:
        response = await call_gemini(prompt, temperature=0.5)
        mood_data = extract_json(response)
        
        # Validate and set defaults
        return {
            "emotion": mood_data.get("emotion", "Neutral"),
            "stress_level": min(10, max(0, mood_data.get("stress_level", 5))),
            "confidence": min(1.0, max(0.0, mood_data.get("confidence", 0.7))),
            "sentiment": mood_data.get("sentiment", "neutral")
        }
    except Exception as e:
        print(f"Mood analysis error: {e}")
        return {
            "emotion": "Neutral",
            "stress_level": 5,
            "confidence": 0.5,
            "sentiment": "neutral"
        }

# API Endpoints

@app.get("/")
async def root():
    return {
        "message": "Serenity AI Mental Health Companion API",
        "version": "1.0.0",
        "status": "active",
        "gemini_configured": model is not None
    }

# Authentication Endpoints
@app.post("/api/register")
async def register(user: UserRegister):
    """Register a new user (simplified - no password hashing for demo)"""
    try:
        users_collection = db.users
        
        # Check if username exists
        existing_user = await users_collection.find_one({"username": user.username})
        if existing_user:
            raise HTTPException(status_code=400, detail="Username already exists")
        
        # Create user
        user_data = {
            "username": user.username,
            "password": user.password,  # In production, hash this!
            "email": user.email,
            "created_at": datetime.utcnow().isoformat(),
            "total_interactions": 0,
            "journal_entries": 0
        }
        
        result = await users_collection.insert_one(user_data)
        
        return {
            "success": True,
            "message": "User registered successfully",
            "user": {
                "id": str(result.inserted_id),
                "username": user.username,
                "email": user.email
            }
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        # If MongoDB is not available, allow registration anyway for demo
        return {
            "success": True,
            "message": "User registered successfully (demo mode)",
            "user": {
                "id": "demo_" + user.username,
                "username": user.username,
                "email": user.email
            }
        }

@app.post("/api/login")
async def login(credentials: UserLogin):
    """Login user (simplified authentication for demo)"""
    try:
        users_collection = db.users
        
        # Find user
        user = await users_collection.find_one({
            "username": credentials.username,
            "password": credentials.password  # In production, verify hashed password!
        })
        
        if not user:
            raise HTTPException(status_code=401, detail="Invalid username or password")
        
        return {
            "success": True,
            "message": "Login successful",
            "user": {
                "id": str(user["_id"]),
                "username": user["username"],
                "email": user.get("email", ""),
                "total_interactions": user.get("total_interactions", 0),
                "journal_entries": user.get("journal_entries", 0)
            }
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        # If MongoDB is not available, allow demo login for specific users
        if credentials.username == "demo" and credentials.password == "demo123":
            return {
                "success": True,
                "message": "Login successful (demo mode)",
                "user": {
                    "id": "demo_user",
                    "username": "demo",
                    "email": "demo@serenity.ai",
                    "total_interactions": 0,
                    "journal_entries": 0
                }
            }
        raise HTTPException(status_code=401, detail="Invalid username or password")

@app.post("/api/chat")
async def chat(data: ChatMessage):
    """Main chat endpoint with mood analysis and risk detection"""
    
    # 1. Risk Detection (highest priority)
    risk_result = await detect_risk(data.message)
    
    if risk_result["risk_detected"]:
        return {
            "response": "I'm very concerned about what you've shared. Your safety is the most important thing right now. Please reach out to one of these helplines - they have trained professionals who can provide immediate support.",
            "mood": {
                "emotion": "Distressed",
                "stress_level": 10,
                "confidence": 1.0,
                "sentiment": "negative"
            },
            "risk_alert": risk_result,
            "timestamp": datetime.utcnow().isoformat()
        }
    
    # 2. Mood Analysis
    mood_data = await analyze_mood(data.message)
    
    # 3. Generate Empathetic Response
    history_context = ""
    if data.conversation_history:
        recent_history = data.conversation_history[-5:]  # Last 5 messages
        history_context = "\n".join([
            f"{'User' if msg.get('role') == 'user' else 'Assistant'}: {msg.get('content', '')}"
            for msg in recent_history
        ])
    
    chat_prompt = f"""You are Serenity, an empathetic AI mental health companion. Your purpose is to provide warm, non-judgmental emotional support.

Conversation context:
{history_context if history_context else "First message in conversation"}

Current user emotion: {mood_data['emotion']} (stress level: {mood_data['stress_level']}/10)

User's message: "{data.message}"

Guidelines:
- Acknowledge their feelings with empathy
- Respond warmly and conversationally
- Offer ONE actionable suggestion (breathing exercise, reframing, grounding technique, etc.)
- Ask a gentle follow-up question if appropriate
- Keep response under 150 words
- Never diagnose or replace professional help
- If they share success, celebrate with them
- If overwhelmed, suggest a quick calming technique

Respond naturally and supportively:"""
    
    ai_response = await call_gemini(chat_prompt, temperature=0.8)
    
    # 4. Store mood data
    try:
        await db.mood_history.insert_one({
            "user_id": data.user_id,
            "message": data.message,
            "mood_data": mood_data,
            "timestamp": datetime.utcnow()
        })
    except Exception as e:
        print(f"Database error: {e}")
    
    return {
        "response": ai_response,
        "mood": mood_data,
        "risk_alert": None,
        "timestamp": datetime.utcnow().isoformat()
    }

@app.post("/api/analyze-mood")
async def analyze_mood_endpoint(data: MoodAnalysisRequest):
    """Standalone mood analysis endpoint"""
    mood_data = await analyze_mood(data.text)
    
    # Store in database
    try:
        await db.mood_history.insert_one({
            "user_id": data.user_id,
            "text": data.text,
            "mood_data": mood_data,
            "timestamp": datetime.utcnow()
        })
    except Exception as e:
        print(f"Database error: {e}")
    
    return mood_data

@app.get("/api/mood-history/{user_id}")
async def get_mood_history(user_id: str, days: int = 7):
    """Get mood history for analytics"""
    start_date = datetime.utcnow() - timedelta(days=days)
    
    try:
        cursor = db.mood_history.find({
            "user_id": user_id,
            "timestamp": {"$gte": start_date}
        }).sort("timestamp", 1)
        
        history = []
        async for doc in cursor:
            doc['_id'] = str(doc['_id'])
            doc['timestamp'] = doc['timestamp'].isoformat()
            history.append(doc)
        
        return {"history": history, "count": len(history)}
    except Exception as e:
        print(f"Database error: {e}")
        return {"history": [], "count": 0}

@app.post("/api/journal")
async def create_journal(entry: JournalEntry):
    """Create journal entry with AI insights"""
    
    # Generate AI insights
    prompt = f"""Analyze this journal entry and provide supportive insights.

Entry: "{entry.content}"

Return ONLY valid JSON with this structure:
{{
  "dominant_emotions": ["emotion1", "emotion2", "emotion3"],
  "stress_level": 0-10,
  "anxiety_indicators": true/false,
  "sentiment": "positive/negative/neutral",
  "insight": "one encouraging insight or observation (max 100 words)"
}}
"""
    
    try:
        response = await call_gemini(prompt, temperature=0.6)
        insights = extract_json(response)
    except:
        insights = {
            "dominant_emotions": ["Neutral"],
            "stress_level": 5,
            "anxiety_indicators": False,
            "sentiment": "neutral",
            "insight": "Thank you for sharing your thoughts."
        }
    
    # Store journal entry
    journal_doc = {
        "user_id": entry.user_id,
        "title": entry.title,
        "content": entry.content,
        "insights": insights,
        "timestamp": datetime.utcnow()
    }
    
    try:
        result = await db.journal_entries.insert_one(journal_doc)
        journal_doc['_id'] = str(result.inserted_id)
        journal_doc['timestamp'] = journal_doc['timestamp'].isoformat()
    except Exception as e:
        print(f"Database error: {e}")
        raise HTTPException(status_code=500, detail="Failed to save journal entry")
    
    return journal_doc

@app.get("/api/journal/{user_id}")
async def get_journal_entries(user_id: str, limit: int = 10):
    """Get journal entries for a user"""
    try:
        cursor = db.journal_entries.find({
            "user_id": user_id
        }).sort("timestamp", -1).limit(limit)
        
        entries = []
        async for doc in cursor:
            doc['_id'] = str(doc['_id'])
            doc['timestamp'] = doc['timestamp'].isoformat()
            entries.append(doc)
        
        return {"entries": entries}
    except Exception as e:
        print(f"Database error: {e}")
        return {"entries": []}

@app.post("/api/meditation")
async def generate_meditation(data: MoodAnalysisRequest):
    """Generate personalized meditation script"""
    
    prompt = f"""Generate a calming guided meditation script (2-3 minutes) for someone feeling {data.text}.

Structure:
1. Opening (welcoming, settling in)
2. Breathing exercise (specific technique)
3. Body scan or visualization
4. Positive affirmation
5. Closing

Make it warm, gentle, and easy to follow. Use present tense. Format as paragraphs, not numbered steps.
Max 300 words.
"""
    
    try:
        meditation_script = await call_gemini(prompt, temperature=0.7)
        
        # Store meditation
        await db.meditations.insert_one({
            "user_id": data.user_id,
            "emotion": data.text,
            "script": meditation_script,
            "timestamp": datetime.utcnow()
        })
        
        return {
            "script": meditation_script,
            "duration": "2-3 minutes",
            "emotion_focus": data.text
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/community/post")
async def create_community_post(post: CommunityPost):
    """Create anonymous community post with AI moderation"""
    
    # AI Moderation
    moderation_prompt = f"""Does this community post contain any of the following:
- Bullying or harassment
- Hate speech or discrimination
- Explicit harmful advice
- Spam or inappropriate content

Post: "{post.content}"

Respond ONLY with valid JSON:
{{"toxic": true/false, "reason": "brief explanation", "severity": "none/low/medium/high"}}
"""
    
    try:
        response = await call_gemini(moderation_prompt, temperature=0.3)
        moderation_result = extract_json(response)
        
        if moderation_result.get('toxic', False):
            return {
                "success": False,
                "message": "Your post contains content that doesn't align with our community guidelines. Please revise and try again.",
                "reason": moderation_result.get('reason', '')
            }
    except:
        # If moderation fails, allow post but flag for review
        moderation_result = {"toxic": False, "flagged_for_review": True}
    
    # Generate anonymous identifier
    anonymous_id = f"User_{hash(post.user_id + str(datetime.utcnow())) % 10000:04d}"
    
    post_doc = {
        "content": post.content,
        "anonymous_id": anonymous_id,
        "timestamp": datetime.utcnow(),
        "reactions": {},
        "moderation": moderation_result
    }
    
    try:
        result = await db.community_posts.insert_one(post_doc)
        post_doc['_id'] = str(result.inserted_id)
        post_doc['timestamp'] = post_doc['timestamp'].isoformat()
        
        return {
            "success": True,
            "post": post_doc
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/community/posts")
async def get_community_posts(limit: int = 20, skip: int = 0):
    """Get community posts"""
    try:
        cursor = db.community_posts.find().sort("timestamp", -1).skip(skip).limit(limit)
        
        posts = []
        async for doc in cursor:
            doc['_id'] = str(doc['_id'])
            doc['timestamp'] = doc['timestamp'].isoformat()
            posts.append(doc)
        
        return {"posts": posts}
    except Exception as e:
        print(f"Database error: {e}")
        return {"posts": []}

@app.post("/api/burnout/predict")
async def predict_burnout(data: BurnoutData):
    """Predict burnout risk for students"""
    
    prompt = f"""Analyze this student's data and predict burnout risk:

Study hours per day: {data.study_hours}
Sleep hours per night: {data.sleep_hours}
Pending assignments (1-5 scale): {data.assignments_pending}
Has extracurriculars: {data.has_extracurriculars}

Return ONLY valid JSON:
{{
  "risk_level": "Low/Medium/High",
  "risk_score": 0-100,
  "recommendation": "specific actionable advice (100 words max)",
  "warning_signs": ["sign1", "sign2", "sign3"]
}}
"""
    
    try:
        response = await call_gemini(prompt, temperature=0.5)
        prediction = extract_json(response)
        
        # Store prediction
        await db.burnout_assessments.insert_one({
            "user_id": data.user_id,
            "input_data": data.dict(),
            "prediction": prediction,
            "timestamp": datetime.utcnow()
        })
        
        return prediction
    except Exception as e:
        # Fallback calculation
        risk_score = 0
        if data.study_hours > 8:
            risk_score += 30
        if data.sleep_hours < 6:
            risk_score += 40
        if data.assignments_pending > 3:
            risk_score += 20
        if data.has_extracurriculars and data.study_hours > 6:
            risk_score += 10
        
        if risk_score < 40:
            risk_level = "Low"
        elif risk_score < 70:
            risk_level = "Medium"
        else:
            risk_level = "High"
        
        return {
            "risk_level": risk_level,
            "risk_score": risk_score,
            "recommendation": "Consider balancing your workload and prioritizing sleep.",
            "warning_signs": ["Long study hours", "Insufficient sleep", "High workload"]
        }

@app.get("/api/daily-message")
async def get_daily_message():
    """Get daily positive message (cached for the day)"""
    today = datetime.utcnow().date()
    
    # Check if we have today's message
    try:
        cached_message = await db.daily_messages.find_one({
            "date": today.isoformat()
        })
        
        if cached_message:
            cached_message['_id'] = str(cached_message['_id'])
            return {"message": cached_message['message'], "cached": True}
    except:
        pass
    
    # Generate new message
    prompt = """Generate a short, uplifting message (max 100 words) to encourage someone managing their mental health. 
Make it personal, hopeful, and actionable. Focus on self-compassion, resilience, or small positive steps.
Just return the message text, no JSON."""
    
    try:
        message = await call_gemini(prompt, temperature=0.9)
        message = message.strip()
        
        # Cache it
        await db.daily_messages.insert_one({
            "date": today.isoformat(),
            "message": message,
            "timestamp": datetime.utcnow()
        })
        
        return {"message": message, "cached": False}
    except Exception as e:
        return {
            "message": "Remember: You are stronger than you think. Every small step forward matters. Be kind to yourself today. 💙",
            "cached": False,
            "error": str(e)
        }

@app.get("/api/stats/{user_id}")
async def get_user_stats(user_id: str):
    """Get overall user statistics"""
    try:
        # Mood stats
        mood_count = await db.mood_history.count_documents({"user_id": user_id})
        
        # Journal stats
        journal_count = await db.journal_entries.count_documents({"user_id": user_id})
        
        # Recent mood trend (last 7 days)
        start_date = datetime.utcnow() - timedelta(days=7)
        recent_moods = []
        cursor = db.mood_history.find({
            "user_id": user_id,
            "timestamp": {"$gte": start_date}
        })
        async for doc in cursor:
            recent_moods.append(doc.get('mood_data', {}).get('emotion', 'Neutral'))
        
        return {
            "total_interactions": mood_count,
            "journal_entries": journal_count,
            "recent_mood_trend": recent_moods,
            "user_since": start_date.isoformat()
        }
    except Exception as e:
        print(f"Stats error: {e}")
        return {
            "total_interactions": 0,
            "journal_entries": 0,
            "recent_mood_trend": [],
            "error": str(e)
        }

if __name__ == "__main__":
    import uvicorn
    print("Starting Serenity Backend on http://0.0.0.0:8001")
    uvicorn.run(app, host="0.0.0.0", port=8001)
