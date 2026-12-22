
import pyttsx3
import json
import os

SETTINGS_FILE = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "voice_config.json"
)

def get_available_voices():
    engine = pyttsx3.init()
    voices = engine.getProperty("voices")

    return [
        {
            "index": index,
            "name": voice.name,
            "id": voice.id
        }
        for index, voice in enumerate(voices)
    ]


def load_settings():
    if os.path.exists(SETTINGS_FILE):
        with open(SETTINGS_FILE, "r") as file:
            return json.load(file)

    return {
        "gender": "male",
        "voice_index": 0,
        "rate": 170,
        "volume": 1.0,
        "mood": "friendly",
        "language": "english"
    }


def save_settings(settings):
    with open(SETTINGS_FILE, "w") as file:
        json.dump(settings, file, indent=4)


def set_voice(gender):
    voices = get_available_voices()

    if gender.lower() == "male":
        voice_index = 0
    elif gender.lower() == "female":
        voice_index = 1
    else:
        return {"error": "Choose male or female voice"}

    settings = load_settings()
    settings["gender"] = gender.lower()
    settings["voice_index"] = voice_index

    save_settings(settings)

    return {
        "message": f"JARVIS voice changed to {gender}",
        "voice": voices[voice_index]["name"]
    }


def speak_with_settings(text):
    engine = pyttsx3.init()

    settings = load_settings()
    voices = engine.getProperty("voices")

    index = settings["voice_index"]

    if index < len(voices):
        engine.setProperty("voice", voices[index].id)

    engine.setProperty("rate", settings["rate"])
    engine.setProperty("volume", settings["volume"])

    engine.say(text)
    engine.runAndWait()
