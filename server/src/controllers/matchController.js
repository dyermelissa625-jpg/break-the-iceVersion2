const pool = require('../config/db');
const redisClient = require('../config/redis');
const {createGameRoom} = require('../services/gameService')

//const games = ['2 Truths 1 lie', 'Song Association', 'Truth or Dare','Link Maze'];
const games = ['Song Association'];

const createMatchController = (io) => {
    const joinQueue = async (req, res) => {
        const userId = req.userId;
        try {
            await pool.query('UPDATE users SET is_online = true WHERE user_id = $1', [userId]);
            const interestsResult = await pool.query('SELECT interest_id FROM user_interests WHERE user_id = $1', [userId]);
            const interestIds = interestsResult.rows.map(r => r.interest_id.toString());

            if (interestIds.length === 0) {
                return res.status(400).json({ error: 'Complete your profile before matching' });
            }

            //store curr user interest into redis set
            const userQueueKey = `queue:${userId}`;
            await redisClient.del(userQueueKey);
            await redisClient.sAdd(userQueueKey, interestIds);
            await redisClient.expire(userQueueKey, 300);

            //add curr user into queue
            await redisClient.sAdd('queue:active', userId.toString());
            await redisClient.expire('queue:active', 300);

            //get all other users in queue
            const activeUsers = await redisClient.sMembers('queue:active');
            const candidates = activeUsers.filter(id => id !== userId.toString());

            let bestMatch = null;
            let bestScore = -1;

            for (const candidateId of candidates) {
                const candidateKey = `queue:${candidateId}`;
                const sharedInterests = await redisClient.sInter([userQueueKey, candidateKey]);
                if (sharedInterests.length > bestScore) {
                    bestScore = sharedInterests.length;
                    bestMatch = candidateId;
                }
            }

            // picking random game
            const game = games[Math.floor(Math.random() * games.length)];

            // no match found — keep user in queue and return waiting status
            if (!bestMatch) {
                return res.json({ matched: false, message: 'Waiting for a match...' });
            }

            //fetch opponent info from db
            const opponentResult = await pool.query('SELECT user_id, username FROM users WHERE user_id = $1', [bestMatch]);
            const opponent = opponentResult.rows[0];
            
            const userResult = await pool.query('SELECT username FROM users WHERE user_id = $1', [userId]);
            const currentUser = userResult.rows[0];

            const matchKey = `match:${[userId, parseInt(bestMatch)].sort((a, b) => a - b).join(':')}`;
            const acquired = await redisClient.set(matchKey, '1', {NX: true,EX: 30,});
            if (!acquired) {
                return res.json({matched: false,message: 'Match already processing',});}

    
            const userSocketId = await redisClient.get(`socket:${userId}`);
            const opponentSocketId = await redisClient.get(`socket:${bestMatch}`);
            console.log('User socket:', userSocketId);
            console.log('Opponent socket:', opponentSocketId);

            const sortedIds = [userId, parseInt(bestMatch)].sort((a, b) => a - b);
            const roomId = `room:${sortedIds[0]}:${sortedIds[1]}`;
            await createGameRoom(roomId, userId, parseInt(bestMatch));

            // build payloads
            const payloadForUser = {
                opponent: { username: opponent.username },
                game,
                roomId,
                sharedInterests: bestScore,
            };
            const payloadForOpponent = {
                opponent: { username: currentUser.username },
                game,
                roomId,
                sharedInterests: bestScore,
            };

            // emit to whoever has a socket
            if (userSocketId) {
                io.to(userSocketId).emit('match:found', payloadForUser);
                io.sockets.sockets.get(userSocketId)?.join(roomId);
            }
            if (opponentSocketId) {
                io.to(opponentSocketId).emit('match:found', payloadForOpponent);
                io.sockets.sockets.get(opponentSocketId)?.join(roomId);
            }

            //remove both users from queue bc they are already matched
            await redisClient.sRem('queue:active', userId.toString());
            await redisClient.sRem('queue:active', bestMatch);
            await redisClient.del(userQueueKey);
            await redisClient.del(`queue:${bestMatch}`);

            //set opponent as offline
            await pool.query('UPDATE users SET is_online = false WHERE user_id = $1', [bestMatch]);

            return res.json({
                matched: true,
                opponent: { username: opponent.username },
                game,
                roomID,
                sharedInterests: bestScore,
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    };

    const leaveQueue = async (req, res) => {
        const userId = req.userId;
        try {
            await redisClient.sRem('queue:active', userId.toString());
            await redisClient.del(`queue:${userId}`);
            await pool.query('UPDATE users SET is_online = false WHERE user_id = $1', [userId]);
            return res.json({ message: 'left queue' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    };

    return { joinQueue, leaveQueue };
};

module.exports = {createMatchController};