const app = require('./app');
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const redisClient = require('./config/redis');

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const createMatchRouter = require('./routes/match');
app.use('/api/match', createMatchRouter(io));

io.on('connection', (socket) => {
  console.log('New socket connection: ', socket.id);

  // client sends their JWT token immediately after connecting
  socket.on('authenticate', async (token) => {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userId = decoded.userId;

      // store userId → socketId in Redis
      await redisClient.set(`socket:${userId}`, socket.id);
      console.log(`User ${userId} authenticated on socket ${socket.id}`);
      socket.emit('authenticated', { success: true });

      // store userId on socket object for later use
      socket.userId = userId;
    } catch (err) {
      console.log('Socket auth failed');
      socket.emit('authenticated', { success: false });
      socket.disconnect();
    }
  });

  socket.on('disconnect', async () => {
    console.log('Socket disconnected: ', socket.id);
    if (socket.userId) {
      await redisClient.del(`socket:${socket.userId}`);
    }
  });
});

const PORT = process.env.PORT || 5002;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});