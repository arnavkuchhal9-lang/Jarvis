
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests
import pyttsx3

app = FastAPI()

# Voice function
def speak(text):
    engine = pyttsx3.init()
    engine.setProperty('rate', 170)
    engine.setProperty('volume', 1.0)

    engine.say(text)
    engine.runAndWait()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str


@app.get("/")
def home():
    return {"message": "JARVIS Backend is Working!"}


@app.post("/chat")
def chat(request: ChatRequest):

    prompt = (
        "You are JARVIS, Arnav's personal AI assistant. "
        "Your name is JARVIS. Always identify yourself as JARVIS. "
        "Never say you are not JARVIS. "
        "Speak naturally in simple English or Hinglish. "
        "Keep answers friendly and clear. "
        "User: " + request.message +
        "\nJARVIS:"
    )

    response = requests.post(
        "http://localhost:11434/api/generate",
        json={
            "model": "llama3.2:3b",
            "prompt": prompt,
            "stream": False
        },
        timeout=120
    )

    data = response.json()

    reply = data["response"]

    speak(reply)

    return {"reply": reply}
