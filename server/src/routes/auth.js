const express = require('express');
const {register, login,saveSubjects, saveInterests,generateUsername} = require('../controllers/authController')
const authenticateToken = require('../middleware/auth')

const router = express.Router();
router.get('/generate-username',generateUsername);
router.post('/register',register);
router.post('/subjects', authenticateToken, saveSubjects);
router.post('/interests', authenticateToken, saveInterests);
router.post('/login',login);


module.exports = router;