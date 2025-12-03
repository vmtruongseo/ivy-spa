import { createServer } from 'http';
import { Server } from 'socket.io';

const httpServer = createServer((req, res) => {
  // Health check endpoint
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Socket Server is running');
});

const io = new Server(httpServer, {
  cors: {
    origin: "*", // Allow all origins for dev
    methods: ["GET", "POST"]
  }
});

const users = {}; // userId -> socketId

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('register', (userId) => {
    users[userId] = socket.id;
    console.log(`User registered: ${userId} -> ${socket.id}`);
  });

  socket.on('call_user', ({ userToCall, signalData, from }) => {
    const targetSocketId = users[userToCall];
    if (targetSocketId) {
      io.to(targetSocketId).emit('incoming_call', { signal: signalData, from });
    } else {
      console.log(`User ${userToCall} not found`);
    }
  });

  socket.on('answer_call', (data) => {
    const targetSocketId = users[data.to];
    if (targetSocketId) {
      io.to(targetSocketId).emit('call_accepted', data.signal);
    }
  });

  socket.on('ice-candidate', ({ target, candidate }) => {
    const targetSocketId = users[target];
    if (targetSocketId) {
      io.to(targetSocketId).emit('ice-candidate', candidate);
    }
  });

  socket.on('end_call', ({ to }) => {
    const targetSocketId = users[to];
    if (targetSocketId) {
      io.to(targetSocketId).emit('call_ended');
    }
  });

  socket.on('chat_message', ({ to, message }) => {
    const targetSocketId = users[to];
    if (targetSocketId) {
      io.to(targetSocketId).emit('chat_message', message);
    }
  });

  socket.on('send_emoji', ({ to, emoji }) => {
    const targetSocketId = users[to];
    if (targetSocketId) {
      io.to(targetSocketId).emit('receive_emoji', emoji);
    }
  });

  socket.on('disconnect', () => {
    // Remove user from map
    const userId = Object.keys(users).find(key => users[key] === socket.id);
    if (userId) {
      delete users[userId];
    }
    console.log('User disconnected');
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Signaling Server running on port ${PORT}`);
});
