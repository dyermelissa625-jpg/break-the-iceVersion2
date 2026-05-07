-- Database: breaktheice

CREATE TABLE users (
  user_id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  age INT CHECK (age BETWEEN 13 AND 19),
  is_online BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE matches (
  match_id SERIAL PRIMARY KEY,
  user1_id INT NOT NULL,
  user2_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user1 FOREIGN KEY (user1_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_user2 FOREIGN KEY (user2_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT no_self_match CHECK (user1_id <> user2_id)
);

CREATE TABLE subjects (
  subject_id SERIAL PRIMARY KEY,
  subject_name VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE interests (
  interest_id SERIAL PRIMARY KEY,
  interest_name VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE user_subjects (
  user_id INT,
  subject_id INT,
  PRIMARY KEY (user_id, subject_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE CASCADE
);

CREATE TABLE user_interests (
  user_id INT,
  interest_id INT,
  PRIMARY KEY (user_id, interest_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (interest_id) REFERENCES interests(interest_id) ON DELETE CASCADE
);

CREATE TABLE games (
  game_id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE word_bank (
  word_id SERIAL PRIMARY KEY,
  word VARCHAR(50) UNIQUE NOT NULL,
  difficulty_level VARCHAR(10) CHECK (difficulty_level IN ('easy','medium','hard'))
);

CREATE TABLE banned_words (
  word_id SERIAL PRIMARY KEY,
  word VARCHAR(50) UNIQUE NOT NULL
);

--inserted subjects and interests 05/05

INSERT INTO subjects (subject_name) VALUES
('English A: Language & Literature HL'),
('English A: Language & Literature SL'),
('English A: Literature HL'),
('English A: Literature SL'),
('Chinese A: Language & Literature HL'),
('Chinese A: Language & Literature SL'),
('Chinese A: Literature HL'),
('Chinese A: Literature SL'),
('Korean A: Language & Literature HL'),
('Korean A: Language & Literature SL'),
('Korean A: Literature HL'),
('Korean A: Literature SL'),
('Chinese B HL'),
('Chinese B SL'),
('French B HL'),
('French B SL'),
('Spanish B HL'),
('Spanish B SL'),
('Chinese Ab Initio'),
('French Ab Initio'),
('Spanish Ab Initio'),
('Economics HL'),
('Economics SL'),
('Geography HL'),
('Geography SL'),
('History HL'),
('History SL'),
('Global Politics HL'),
('Global Politics SL'),
('Psychology HL'),
('Psychology SL'),
('Biology HL'),
('Biology SL'),
('Chemistry HL'),
('Chemistry SL'),
('Computer Science HL'),
('Computer Science SL'),
('Design Technology HL'),
('Design Technology SL'),
('Physics HL'),
('Physics SL'),
('Sports, Exercise & Health Science HL'),
('Sports, Exercise & Health Science SL'),
('Mathematics: Analysis & Approaches HL'),
('Mathematics: Analysis & Approaches SL'),
('Mathematics: Applications & Interpretation HL'),
('Mathematics: Applications & Interpretation SL'),
('Music HL'),
('Music SL'),
('Theatre HL'),
('Theatre SL'),
('Visual Arts HL'),
('Visual Arts SL');

INSERT INTO interests (interest_name) VALUES
('Digital Art'), ('Photography'), ('Video Editing'),
('Fashion'), ('Reading'), ('Journaling'),
('Music Production'), ('Singing'), ('Anime'),
('Gaming'), ('Pop Music'), ('Rock Music'),
('K-Pop'), ('Hip Hop'), ('LoFi'), ('Jazz'),
('Badminton'), ('Football'), ('Gym'), ('Golf'),
('Baseball'), ('Swimming'), ('Running'), ('Dance'),
('Cycling'), ('Tennis'), ('Cricket'), ('Café Hopping'),
('Cinema'), ('Travelling'), ('Volunteering'),
('Cooking'), ('Baking'), ('Fishing'), ('Repo');