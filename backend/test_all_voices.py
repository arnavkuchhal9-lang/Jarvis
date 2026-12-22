
import pyttsx3

engine = pyttsx3.init()
voices = engine.getProperty('voices')

for index, voice in enumerate(voices):
    print(f"\nTesting Voice {index}: {voice.name}")

    engine.setProperty('voice', voice.id)
    engine.setProperty('rate', 165)

    engine.say(f"Hello Arnav! I am JARVIS. This is voice number {index}.")
    engine.runAndWait()

print("\nAll voice tests completed!")
