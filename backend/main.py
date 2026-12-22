
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests
import speech_recognition as sr

from voice_settings import (
    load_settings,
    save_settings,
    set_voice,
    speak_with_settings,
    get_available_voices
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    message: str


class VoiceRequest(BaseModel):
    gender: str


@app.get("/")
def home():
    return {"message": "JARVIS Backend is Working!"}


@app.get("/voice-settings")
def get_voice_settings():
    return {
        "settings": load_settings(),
        "available_voices": get_available_voices()
    }


@app.post("/voice")
def change_voice(request: VoiceRequest):
    result = set_voice(request.gender)

    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])

    return result


@app.post("/listen")
def listen():
    recognizer = sr.Recognizer()

    try:
        with sr.Microphone() as source:
            print("JARVIS: Listening...")
            recognizer.adjust_for_ambient_noise(source, duration=0.5)
            audio = recognizer.listen(
                source,
                timeout=5,
                phrase_time_limit=8
            )

        text = recognizer.recognize_google(
            audio,
            language="en-IN"
        )

        print("You said:", text)
        return {"transcript": text}

    except sr.WaitTimeoutError:
        raise HTTPException(status_code=408, detail="No speech detected.")

    except sr.UnknownValueError:
        raise HTTPException(status_code=400, detail="Could not understand your voice.")

    except sr.RequestError:
        raise HTTPException(status_code=503, detail="Speech recognition network error.")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat")
def chat(request: ChatRequest):

    prompt = (
        "You are JARVIS, Arnav's personal AI assistant. "
        "Your name is JARVIS. Always identify yourself as JARVIS. "
        "Speak naturally in simple English or Hinglish. "
        "Keep answers friendly and clear. "
        "User: " + request.message +
        "\nJARVIS:"
    )

    try:
        response = requests.post(
            "http://localhost:11434/api/generate",
            json={
                "model": "llama3.2:3b",
                "prompt": prompt,
                "stream": False
            },
            timeout=120
        )

        response.raise_for_status()
        data = response.json()

        reply = data.get(
            "response",
            "Sorry Arnav, I could not generate a reply."
        )

        speak_with_settings(reply)

        return {"reply": reply}

    except requests.RequestException as e:
        raise HTTPException(
            status_code=503,
            detail=f"Ollama connection error: {str(e)}"
        )
