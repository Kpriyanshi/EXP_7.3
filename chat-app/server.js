// Import necessary modules
const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const cors = require('cors');

// Setup Express app
const app = express();
app.use(cors()); // Enable CORS for client connection

// Create an HTTP server
const server = http.createServer(app);

// Initialize Socket.io server
// The '*' allows connections from any origin (be specific in production)
const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000", // Replace with your React app URL
        methods: ["GET", "POST"]
    }
});

// Root endpoint (for basic testing)
app.get('/', (req, res) => {
  res.send('Chat server is running!');
});

// Socket.io Connection Logic
io.on('connection', (socket) => {
    // 1. Log connection
    console.log(`User connected: ${socket.id}`);

    // 2. Handle 'chat message' event
    socket.on('chat message', (msg) => {
        // Log the received message on the server
        console.log(`Message received: ${msg.user} - ${msg.text}`);
        
        // Add a timestamp to the message
        const timestamp = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
        const messageWithTime = { 
            user: msg.user, 
            text: msg.text, 
            time: timestamp 
        };

        // Broadcast the message to ALL connected clients (including the sender)
        io.emit('chat message', messageWithTime);
    });

    // 3. Handle disconnection
    socket.on('disconnect', () => {
        console.log('User disconnected', socket.id);
    });
});

// Start the server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});