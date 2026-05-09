const express = require('express');
const authenticateToken = require('../middleware/auth');
const createMatchController = require('../controllers/matchController');

const createMatchRouter = io =>{
    const { joinQueue, leaveQueue } = createMatchController(io);
    const router = express.Router();
    router.post('/queue', authenticateToken, joinQueue);
    router.delete('/queue', authenticateToken, leaveQueue);
    return router
}

module.exports = createMatchRouter;
