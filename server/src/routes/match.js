const express = require('express');
const authenticateToken = require('../middleware/auth');
const {joinQueue, leaveQueue} = require('../controllers/matchController');

const router = express.Router();
router.post('/queue', authenticateToken, joinQueue);
router.delete('/queue', authenticateToken, leaveQueue);

module.exports = router;