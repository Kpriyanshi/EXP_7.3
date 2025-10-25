import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import './App.css'; // Add basic styling here

// Connect to the Socket.io server
const socket = io('http://localhost:3001'); // Ensure this matches your server port

function App() {
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState('');
  const [chatLog, setChatLog] = useState([]);
  const [isNameSet, setIsNameSet] = useState(false);
  const messagesEndRef = useRef(null); // Ref for auto-scrolling

  // Effect to handle incoming messages
  useEffect(() => {
    socket.on('chat message', (msg) => {
      // Add the new message to the chat log
      setChatLog(prevLog => [...prevLog, msg]);
    });

    // Cleanup function: remove the listener when the component unmounts
    return () => {
      socket.off('chat message');
    };
  }, []);

  // Effect for auto-scrolling
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatLog]);

  // Handle setting the username
  const handleSetName = (e) => {
    e.preventDefault();
    if (username.trim()) {
      setIsNameSet(true);
    }
  };

  // Handle sending a message
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (message.trim() && isNameSet) {
      // Emit the 'chat message' event to the server
      socket.emit('chat message', { user: username, text: message });
      setMessage(''); // Clear the input field
    }
  };

  // --- UI RENDERING ---

  if (!isNameSet) {
    return (
      <div className="chat-container">
        <h2>Enter Your Name</h2>
        <form onSubmit={handleSetName}>
          <input
            type="text"
            placeholder="Your Name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <button type="submit">Start Chatting</button>
        </form>
      </div>
    );
  }

  return (
    <div className="chat-app-wrapper">
      <div className="real-time-chat-container">
        <h2>Real-Time Chat</h2>
        <div className="username-display">{username}</div>

        {/* Chat History Area */}
        <div className="chat-history">
          {chatLog.map((msg, index) => (
            <div key={index} className={`message ${msg.user === username ? 'my-message' : 'other-message'}`}>
              <span className="message-header">
                <span className="message-user">{msg.user}</span> 
                <span className="message-time">[{msg.time}]</span>:
              </span> 
              <span className="message-text">{msg.text}</span>
            </div>
          ))}
          <div ref={messagesEndRef} /> {/* For auto-scrolling */}
        </div>

        {/* Message Input Area */}
        <form onSubmit={handleSendMessage} className="message-input-form">
          <input
            type="text"
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button type="submit" disabled={!message.trim()}>Send</button>
        </form>
      </div>
    </div>
  );
}

export default App;