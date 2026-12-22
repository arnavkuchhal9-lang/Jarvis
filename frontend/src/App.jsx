
import { useState } from 'react';
import './App.css';

function App() {
  const isChat = new URLSearchParams(window.location.search).get('chat') === '1';

  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);

  

async function sendMessage() {
  if (!message.trim()) return;

  const userMessage = message.trim();

  setMessages((prev) => [...prev, userMessage]);
  setMessage('');

  try {
    const response = await fetch('http://127.0.0.1:8000/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: userMessage
      })
    });

    const data = await response.json();

    setMessages((prev) => [...prev, data.reply]);

  } catch (error) {
    setMessages((prev) => [...prev, 'Backend connection failed!']);
  }
}


  if (isChat) {
    return (
      <div className="chat-container">
        <h1>JARVIS</h1>
        <p>Your Personal AI Assistant</p>

        <div className="chat-messages">
          <div className="welcome-message">
            Hello Arnav! How can I help you today?
          </div>

          {messages.map((msg, index) => (
            <div className="user-message" key={index}>
              {msg}
            </div>
          ))}
        </div>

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

          <button onClick={sendMessage}>Send</button>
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
