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

  const firstTurn =room.players[Math.floor(Math.random() * room.players.length)];

  await updateGameRoom(roomId, {
    mode: selectedMode,
    status: 'playing',
    currentWord,
    startTime: Date.now(),
    currentTurn:
      selectedMode === 'chain'
        ? firstTurn
        : null,
  });
  console.log('Both voted, emitting to room:', roomId);
  console.log('Mode:', selectedMode, 'Word:', currentWord);
    const sockets = await io.in(roomId).fetchSockets();
    console.log('Sockets in room:', sockets.map(s => s.id));


  io.to(roomId).emit('game:mode-selected', {mode: selectedMode,currentWord,currentTurn:
    selectedMode === 'chain'
      ? firstTurn
      : null,
});
};

// song submission 
const handleSubmit = async (io, socket, roomId, userId, songTitle, artistName, albumArt, previewUrl) => {
  const room = await getGameRoom(roomId);
  if (!room) {
    socket.emit('error', { message: 'Room not found' });
    return;
  }

  if (room.status !== 'playing') {
    socket.emit('error', { message: 'Game not in progress' });
    return;
  }

    if (room.mode === 'chain' && room.currentTurn !== userId) {
    socket.emit('error', {message: 'Not your turn',});
    return;}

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
    previewUrl: previewUrl||verifyResult.previewUrl || null,
    albumArt: albumArt||verifyResult.albumArt || null,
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


// CHAIN MODE
if (room.mode === 'chain') {
  const currentPlayerSubmission = updatedSubmissions[userId];
  const titleWords =currentPlayerSubmission.songTitle.trim().split(/\s+/);
  const nextWord =titleWords[titleWords.length - 1].replace(/[^\w]/g, '').toLowerCase();
  const nextPlayer =room.players.find((id) => id !== userId);
  io.to(roomId).emit('game:result', {
    submissions: updatedSubmissions,
    scores: updatedScores,
    word: room.currentWord,
    nextWord,
    currentTurn: nextPlayer,
  });
  const nextRoundNumber =room.round + 1;
  if (nextRoundNumber > 10) {
    await updateGameRoom(roomId, {
      status: 'finished',
      scores: updatedScores,
    });

    io.to(roomId).emit('game:end', {
      scores: updatedScores,
    });

    return;
  }

  setTimeout(async () => {

    await updateGameRoom(roomId, {
      currentWord: nextWord,
      submissions: {},
      round: nextRoundNumber,
      currentTurn: nextPlayer,
      scores: updatedScores,
    });

    io.to(roomId).emit('game:next-round', {
      word: nextWord,
      round: nextRoundNumber,
      scores: updatedScores,
      currentTurn: nextPlayer,
    });

  }, 5000);

  return;
}

// SIMULTANEOUS MODE
let roundFinished = false;

if (room.mode === 'chain') {
  roundFinished = true;
} else {
  roundFinished =
    Object.keys(updatedSubmissions).length ===
    room.players.length;
}

if (!roundFinished) {
  io.to(roomId).emit('game:player-submitted',{ userId });
  return;
}

io.to(roomId).emit('game:result', {
  submissions: updatedSubmissions,
  scores: updatedScores,
  word: room.currentWord,
});

const fiveMinutes = 5 * 60 * 1000;

const timeElapsed =
  Date.now() - room.startTime;

if (timeElapsed >= fiveMinutes) {

  await updateGameRoom(roomId, {
    status: 'finished',
  });

  io.to(roomId).emit('game:end', {
    scores: updatedScores,
  });

  return;
}

const nextRoundNumber =
  room.round + 1;

if (nextRoundNumber > 10) {

  await updateGameRoom(roomId, {
    status: 'finished',
  });

  io.to(roomId).emit('game:end', {
    scores: updatedScores,
  });

  return;
}

setTimeout(async () => {

  const nextWord =
    await getRandomWord();

  await updateGameRoom(roomId, {
    currentWord: nextWord,
    submissions: {},
    round: nextRoundNumber,
  });

  io.to(roomId).emit('game:next-round', {
    word: nextWord,
    round: nextRoundNumber,
    scores: updatedScores,
  });

}, 5000);}
  
module.exports = { handleVoteMode, handleSubmit, getRandomWord };