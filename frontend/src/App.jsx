
import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const isChat = new URLSearchParams(window.location.search).get('chat') === '1';

  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem('jarvis_messages')) || [];
  } catch {
    return [];
  }
});
useEffect(() => {
  localStorage.setItem('jarvis_messages', JSON.stringify(messages));
}, [messages]);

  const [listening, setListening] = useState(false);
  const [status, setStatus] = useState('');

  const [showSettings, setShowSettings] = useState(false);
  const [voiceGender, setVoiceGender] = useState('female');
  const [changingVoice, setChangingVoice] = useState(false);

  useEffect(() => {
    if (!isChat) return;

    async function loadVoiceSettings() {
      try {
        const response = await fetch('http://127.0.0.1:8000/voice-settings');
        const data = await response.json();

        if (response.ok) {
          setVoiceGender(data.settings.gender || 'male');
        }
      } catch (error) {
        console.log('Could not load voice settings:', error);
      }
    }

    loadVoiceSettings();
  }, [isChat]);

  async function changeVoice(gender) {
    setChangingVoice(true);
    setStatus('Changing JARVIS voice...');

    try {
      const response = await fetch('http://127.0.0.1:8000/voice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ gender })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Voice change failed');
      }

      setVoiceGender(gender);
      setStatus(data.message || 'Voice changed successfully!');

    } catch (error) {
      setStatus(error.message);
    } finally {
      setChangingVoice(false);
    }
  }

  async function sendMessage(textToSend = message) {
    if (!textToSend.trim()) return;

    const userMessage = textToSend.trim();

    setMessages((prev) => [
      ...prev,
      { text: userMessage, sender: 'user' }
    ]);

    setMessage('');
    setStatus('JARVIS is thinking...');

    try {
      const response = await fetch('http://127.0.0.1:8000/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: userMessage })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Backend error');
      }

      setMessages((prev) => [
        ...prev,
        { text: data.reply, sender: 'jarvis' }
      ]);

      setStatus('');

    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { text: 'Backend connection failed!', sender: 'jarvis' }
      ]);

      setStatus(error.message);
    }
  }

  async function startListening() {
    if (listening) return;

    setListening(true);
    setStatus('Listening... Speak now!');

    try {
      const response = await fetch('http://127.0.0.1:8000/listen', {
        method: 'POST'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Microphone error');
      }

      setStatus('You said: ' + data.transcript);

      await sendMessage(data.transcript);

    } catch (error) {
      setStatus(error.message);
    } finally {
      setListening(false);
    }
  }

  if (isChat) {
    return (
      <div className="chat-container">

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h1>JARVIS</h1>
            <p>Your Personal AI Assistant</p>
          </div>

          <button
            onClick={() => setShowSettings(!showSettings)}
            title="Voice Settings"
            style={{
              background: '#102033',
              color: '#00eaff',
              border: '1px solid #00eaff',
              borderRadius: '8px',
              padding: '10px 14px',
              cursor: 'pointer',
              fontSize: '18px'
            }}
          >
            ⚙️
          </button>
        </div>

        {showSettings && (
          <div style={{
            background: '#102033',
            border: '1px solid #00eaff',
            borderRadius: '12px',
            padding: '15px',
            marginTop: '12px'
          }}>
            <h3 style={{ color: '#00eaff', marginTop: 0 }}>
              JARVIS Voice Studio
            </h3>

            <p>Choose your assistant voice:</p>

            <div style={{
              display: 'flex',
              gap: '10px'
            }}>
              <button
                disabled={changingVoice}
                onClick={() => changeVoice('male')}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid #00eaff',
                  background: voiceGender === 'male' ? '#007f99' : '#080d18',
                  color: 'white',
                  cursor: 'pointer'
                }}
              >
                👨 Male
              </button>

              <button
                disabled={changingVoice}
                onClick={() => changeVoice('female')}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '8px',
                  border: '1px solid #00eaff',
                  background: voiceGender === 'female' ? '#007f99' : '#080d18',
                  color: 'white',
                  cursor: 'pointer'
                }}
              >
                👩 Female
              </button>
            </div>

            <p style={{ color: '#00eaff', fontSize: '13px' }}>
              Current voice: {voiceGender}
            </p>
          </div>
        )}

        <div className="chat-messages">
          <div className="welcome-message">
            Hello Arnav! How can I help you today?
          </div>

          {messages.map((msg, index) => (
            <div
              className={
                msg.sender === 'user' ? 'user-message' : 'jarvis-message'
              }
              key={index}
            >
              {msg.text}
            </div>
          ))}
        </div>

        {status && (
          <p style={{ color: '#00eaff', fontSize: '13px' }}>
            {status}
          </p>
        )}

        <div className="chat-input">
          <input
            type="text"
            placeholder="Ask me anything..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') sendMessage();
            }}
          />

          <button
            onClick={startListening}
            disabled={listening}
            title="Speak to JARVIS"
            style={{
              background: listening ? '#ff3333' : '#007f99',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              padding: '10px 15px',
              cursor: listening ? 'wait' : 'pointer',
              marginRight: '8px'
            }}
          >
            {listening ? '🔴' : '🎤'}
          </button>

          <button onClick={() => sendMessage()}>Send</button>
        </div>
      </div>
    );
  }

  return (
    <div className="jarvis-container">
      <button
        className="jarvis-circle"
        onClick={() => window.jarvis.openChat()}
        title="Open JARVIS"
      >
        J
      </button>
    </div>
  );
}

export default App;
