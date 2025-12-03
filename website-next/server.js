import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server } from 'socket.io';

// Force disable Turbopack for Payload compatibility
process.env.TURBOPACK = '0';

const dev = process.env.NODE_ENV !== 'production';
const hostname = '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

console.log('----------------------------------------');
console.log('Starting Custom Server');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('PORT (env):', process.env.PORT);
console.log('PORT (parsed):', port);
console.log('Hostname:', hostname);
console.log('TURBOPACK (env):', process.env.TURBOPACK);
console.log('----------------------------------------');

// Initialize Next.js
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  console.log('Next.js app prepared. Creating HTTP server...');
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  // Initialize Socket.io
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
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
      const userId = Object.keys(users).find(key => users[key] === socket.id);
      if (userId) {
        delete users[userId];
      }
      console.log('User disconnected');
    });
  });

  httpServer.listen(port, hostname, (err) => {
    if (err) throw err;
    console.log(`> Ready on http://${hostname}:${port}`);
  });
}).catch(err => {
  console.error('Error during app.prepare():', err);
  process.exit(1);
});
