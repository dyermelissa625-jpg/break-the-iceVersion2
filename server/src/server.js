const app = require('./app');
const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const redisClient = require('./config/redis');
require('dotenv').config({ override: false });
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const createMatchRouter = require('./routes/match');
const { handleVoteMode, handleSubmit } = require('./services/songAssociationService');

app.use('/api/match', createMatchRouter(io));

io.on('connection', (socket) => {
  console.log('New socket connection: ', socket.id);

  socket.on('authenticate', async (token) => {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const userId = decoded.userId;
      await redisClient.set(`socket:${userId}`, socket.id);
      console.log(`User ${userId} authenticated on socket ${socket.id}`);
      socket.emit('authenticated', { success: true });
      socket.userId = userId;
    } catch (err) {
      console.log('Socket auth failed');
      socket.emit('authenticated', { success: false });
      socket.disconnect();
    }
  });

  socket.on('game:vote-mode', async (data) => {
    console.log('Vote received, socket.userId:', socket.userId, 'data:', data);
    try {
      const { roomId, vote } = data;
      await handleVoteMode(io, socket, roomId, socket.userId, vote);
    } catch (error) {
      console.error(error);
      socket.emit('error', { message: 'Failed to vote for mode' });
    }
  });
  socket.on('game:join-room', (roomId) => {
    socket.join(roomId);
    console.log(`Socket ${socket.id} joined room ${roomId}`);
    socket.emit('game:room-joined');
  });

  socket.on('game:submit', async (data) => {
    try {
      const { roomId, songTitle, artistName, albumArt, previewUrl } = data;
      await handleSubmit(io, socket, roomId, socket.userId, songTitle, artistName, albumArt, previewUrl);
    } catch (error) {
      console.error(error);
      socket.emit('error', { message: 'Failed to submit song' });
    }
  });
  socket.on('disconnect', async () => {
    console.log('Socket disconnected: ', socket.id);

    if (socket.userId) {
      const currentSocket = await redisClient.get(`socket:${socket.userId}`);

      if (currentSocket === socket.id) {
        await redisClient.del(`socket:${socket.userId}`);
      }
    }
  });

});

const PORT = process.env.PORT || 5002;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});