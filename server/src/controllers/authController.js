const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

// ─── Word banks for username generation ───────────────────────────────────────
const adjectives = [
  'Swift', 'Mysterious', 'Chill', 'Bold', 'Curious',
  'Electric', 'Silent', 'Fierce', 'Playful', 'Cosmic',
  'Radiant', 'Shadowy', 'Epic', 'Witty', 'Fearless'
];

const colours = [
  'Red', 'Blue', 'Green', 'Purple', 'Crimson',
  'Azure', 'Emerald', 'Violet', 'Amber', 'Indigo',
  'Scarlet', 'Teal', 'Gold', 'Silver', 'Coral'
];

const animals = [
  'Tiger', 'Wolf', 'Falcon', 'Panther', 'Fox',
  'Eagle', 'Shark', 'Dragon', 'Leopard', 'Hawk',
  'Lion', 'Raven', 'Cobra', 'Jaguar', 'Otter'
];

// picks a random item from any array
function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// generates a zero-padded 4 digit number e.g. "0042"
function getRandomDigits() {
  return Math.floor(Math.random() * 10000).toString().padStart(4, '0');
}

const generateUsername = async (req, res) => {
  try {
    for (let i = 0; i < 10; i++) {
      const username = `${getRandomItem(adjectives)}_${getRandomItem(colours)}_${getRandomItem(animals)}_${getRandomDigits()}`;

      // check if this username already exists 
      const existing = await pool.query(
        'SELECT user_id FROM users WHERE username = $1',
        [username]
      );

      if (existing.rows.length === 0) {
        return res.json({ username });
      }
    }
    return res.status(500).json({ error: 'Could not generate unique username, try again' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const register = async (req, res) => {
  const { username, password, age } = req.body;

  if (!username || !password || !age) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    // double check username isn't taken 
    const existingUser = await pool.query(
      'SELECT user_id FROM users WHERE username = $1',
      [username]
    );
    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'Username already taken, please generate a new one' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const result = await pool.query(
      `INSERT INTO users (username, password_hash, age)
       VALUES ($1, $2, $3)
       RETURNING user_id, username, age`,
      [username, password_hash, age]
    );

    const user = result.rows[0];
    const token = jwt.sign(
      { userId: user.user_id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ token, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};


const login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE username = $1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const passwordCheck = await bcrypt.compare(password, user.password_hash);

    if (!passwordCheck) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user.user_id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

      // fetch saved subjects
    const subjectsResult = await pool.query(
    `SELECT s.subject_id, s.subject_name 
    FROM user_subjects us 
    JOIN subjects s ON us.subject_id = s.subject_id 
    WHERE us.user_id = $1`,
    [user.user_id]
    );
    const interestsResult = await pool.query(
    `SELECT i.interest_id, i.interest_name 
    FROM user_interests ui 
    JOIN interests i ON ui.interest_id = i.interest_id 
    WHERE ui.user_id = $1`,
    [user.user_id]
    );

    return res.status(200).json({
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        age: user.age,
        subjects: subjectsResult.rows,
        interests: interestsResult.rows,
        profileComplete: subjectsResult.rows.length === 6 && interestsResult.rows.length >= 5
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }

};


const saveSubjects = async (req, res) => {
  const { subjectIds } = req.body;
  const userId = req.userId; // comes from auth middleware

  if (!subjectIds || subjectIds.length !== 6) {
    return res.status(400).json({ error: 'Please select exactly 6 subjects' });
  }

  try {
    await pool.query('DELETE FROM user_subjects WHERE user_id = $1', [userId]);

    for (const subjectId of subjectIds) {
      await pool.query(
        'INSERT INTO user_subjects (user_id, subject_id) VALUES ($1, $2)',
        [userId, subjectId]
      );
    }

    res.status(201).json({ message: 'Subjects saved successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};


const saveInterests = async (req, res) => {
  const { interestIds } = req.body;
  const userId = req.userId; // comes from auth middleware

  if (!interestIds || interestIds.length < 5 || interestIds.length > 10) {
    return res.status(400).json({ error: 'Please select between 5 and 10 interests' });
  }

  try {
    await pool.query('DELETE FROM user_interests WHERE user_id = $1', [userId]);

    for (const interestId of interestIds) {
      await pool.query(
        'INSERT INTO user_interests (user_id, interest_id) VALUES ($1, $2)',
        [userId, interestId]
      );
    }

    res.status(201).json({ message: 'Interests saved successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { generateUsername, register, login, saveSubjects, saveInterests };