
import pyttsx3

engine = pyttsx3.init()

voices = engine.getProperty('voices')

print("\n===== AVAILABLE JARVIS VOICES =====\n")

for index, voice in enumerate(voices):
    print("Voice Index:", index)
    print("Voice Name:", voice.name)
    print("Voice ID:", voice.id)
    print("----------------------------------")

print("\nVoice checking completed!")
