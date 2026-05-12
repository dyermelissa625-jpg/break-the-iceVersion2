const redisClient = require('../config/redis')

const ONE_HOUR = 60 * 60;
const ROOM_PREFIX = 'game:room:';

const createGameRoom = async (roomId, player1Id, player2Id)=>{
    const roomKey = `game:room:${roomId}`;
    const roomData = {
        players: [player1Id, player2Id],
        mode: null,          // decided by vote
        votes: {},           // { userId: 'simultaneous' or 'chain' }
        currentWord: null,   // current word prompt
        round: 1,
        scores: { [player1Id]: 0, [player2Id]: 0 },
        submissions: {},     // { userId: { songTitle, artistName, valid, score } }
        status: 'voting',   // voting → playing → finished
        startTime: null,}
    
    await redisClient.set(roomKey, JSON.stringify(roomData), {EX: ONE_HOUR});
    return roomData;
}

const getGameRoom = async (roomId) => {
  const roomKey = `${ROOM_PREFIX}${roomId}`;

  const data = await redisClient.get(roomKey);
  if (!data) return null;

  return JSON.parse(data);
}

const updateGameRoom = async (roomId, updates) =>{
  const roomKey = `game:room:${roomId}`;

  const existing = await redisClient.get(roomKey);
  if (!existing) return null;

  const room = JSON.parse(existing);

  const updatedRoom = {
    ...room,
    ...updates,

    // merge nested objects safely
    scores: {
      ...room.scores,
      ...updates.scores,
    },

    votes: {
      ...room.votes,
      ...updates.votes,
    },

    submissions: {
      ...room.submissions,
      ...updates.submissions,
    },
  };

  await redisClient.set(roomKey, JSON.stringify(updatedRoom), {
    EX: 60 * 60,
  });

  return updatedRoom;
}

module.exports = { createGameRoom, getGameRoom, updateGameRoom };