const { getGameRoom, updateGameRoom } = require('./gameService');
const { verifySong } = require('../controllers/songAssociationController');
const pool = require('../config/db');

// random word from word_bank 
const getRandomWord = async () => {
  const result = await pool.query(
    'SELECT word FROM word_bank ORDER BY RANDOM() LIMIT 1'
  );
  return result.rows[0]?.word || 'fire';
};

//  mode vote 
const handleVoteMode = async (io, socket, roomId, userId, vote) => {
  const room = await getGameRoom(roomId);
  if (!room) {
    socket.emit('error', { message: 'Room not found' });
    return;
  }

  const updatedVotes = { ...room.votes, [userId]: vote };
  await updateGameRoom(roomId, { votes: updatedVotes });

  const voteValues = Object.values(updatedVotes);
  const bothPlayersVoted = voteValues.length === room.players.length;

  if (!bothPlayersVoted) {
    io.to(roomId).emit('game:vote-received', { userId });
    return;
  }

  // decide mode
  let selectedMode;
  const allVotesMatch = voteValues.every(v => v === voteValues[0]);
  if (allVotesMatch) {
    selectedMode = voteValues[0];
  } else {
    selectedMode = voteValues[Math.floor(Math.random() * voteValues.length)];
  }

  const currentWord = await getRandomWord();

  await updateGameRoom(roomId, {
    mode: selectedMode,
    status: 'playing',
    currentWord,
    startTime: Date.now(),
  });
  console.log('Both voted, emitting to room:', roomId);
  console.log('Mode:', selectedMode, 'Word:', currentWord);
    const sockets = await io.in(roomId).fetchSockets();
    console.log('Sockets in room:', sockets.map(s => s.id));

  io.to(roomId).emit('game:mode-selected', { mode: selectedMode, currentWord });
};

// song submission 
const handleSubmit = async (io, socket, roomId, userId, songTitle, artistName) => {
  const room = await getGameRoom(roomId);
  if (!room) {
    socket.emit('error', { message: 'Room not found' });
    return;
  }

  if (room.status !== 'playing') {
    socket.emit('error', { message: 'Game not in progress' });
    return;
  }

  // verify the song contains the current word
  const mockReq = {
    body: { word: room.currentWord, songTitle, artistName }
  };
  const verifyResult = await new Promise((resolve) => {
    const mockRes = {
      status: () => mockRes,
      json: (data) => resolve(data),
    };
    verifySong(mockReq, mockRes);
  });

  // store submission
  const submission = {
    songTitle: verifyResult.songTitle || songTitle,
    artistName: verifyResult.artistName || artistName,
    valid: verifyResult.valid,
    score: verifyResult.score,
    previewUrl: verifyResult.previewUrl || null,
    albumArt: verifyResult.albumArt || null,
  };

  const updatedSubmissions = { ...room.submissions, [userId]: submission };

  // update scores
  const updatedScores = {
    ...room.scores,
    [userId]: (room.scores[userId] || 0) + (submission.score || 0),
  };

  await updateGameRoom(roomId, {
    submissions: updatedSubmissions,
    scores: updatedScores,
  });

  // check if both players submitted
  const bothSubmitted = Object.keys(updatedSubmissions).length === room.players.length;

  if (!bothSubmitted) {
    // notify room one player submitted
    io.to(roomId).emit('game:player-submitted', { userId });
    return;
  }

  // both submitted — emit results
  io.to(roomId).emit('game:result', {
    submissions: updatedSubmissions,
    scores: updatedScores,
    word: room.currentWord,
  });

  // check if 5 minutes is up
  const fiveMinutes = 5 * 60 * 1000;
  const timeElapsed = Date.now() - room.startTime;

  if (timeElapsed >= fiveMinutes) {
    await updateGameRoom(roomId, { status: 'finished' });
    io.to(roomId).emit('game:end', { scores: updatedScores });
    return;
  }

  // start next round after 5 seconds
  setTimeout(async () => {
    const nextWord = await getRandomWord();
    await updateGameRoom(roomId, {
      currentWord: nextWord,
      submissions: {},
      round: room.round + 1,
    });
    io.to(roomId).emit('game:next-round', {
      word: nextWord,
      round: room.round + 1,
      scores: updatedScores,
    });
  }, 5000);
};

module.exports = { handleVoteMode, handleSubmit, getRandomWord };