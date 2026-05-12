# Break the Ice — Dev Log

### Notes
- Stack: React Native (Expo) + Node/Express + PostgreSQL + Redis (later)
- Monorepo structure: /client and /server

### Decisions made
- Using Expo managed workflow for fastest path to TestFlight/Play Store
- JWT auth with refresh tokens
- Email domain verification for IB school emails (to be implemented)

### Goals 04/05
- [X] GitHub repo + folder structure
- [X] Expo client initialised
- [X] Node/Express server initialised
- [X] PostgreSQL users table created
- [X] Auth endpoints (register + login)
- [ ] Auth screens (register + login)

### changes made after team meeting 05/05
- Removed email from auth flow — app is fully anonymous
- Built username generator (adjective_colour_animal_4digits)
- Updated register — no email, username generated server-side
- Updated login — returns subjects, interests, profileComplete flag
- Built saveSubjects endpoint (protected, exactly 6 subjects)
- Built saveInterests endpoint (protected, 5-10 interests)
- Built auth middleware (JWT verification)
- All endpoints tested and working via curl

#### Endpoints summary
- GET  /api/auth/generate-username — generates unique random username
- POST /api/auth/register — creates user with username + password + age
- POST /api/auth/login — returns token + full profile + profileComplete
- POST /api/auth/subjects — saves 6 subject IDs (protected)
- POST /api/auth/interests — saves 5-10 interest IDs (protected)

#### Next session 06/05
- React Native screens:
  - Splash screen
  - Register screen (generate username + set password)
  - Subject selection screen
  - Interest selection screen
  - Login screen
  - Home screen


## Session 2 — [today's date]

### Goals
- [x] Redis setup and configuration
- [x] Matching algorithm with Redis SINTER
- [x] Socket.io installed and running
- [x] Game screen built
- [ ] Socket authentication — next session
- [ ] Real-time game rooms — next session
- [ ] Song Association — next session

### What we built
- Redis queue system for matchmaking
- Cosine-style interest matching using Redis SINTER
- joinQueue and leaveQueue endpoints (protected)
- Socket.io server running on same port as Express
- GameScreen with prompts for all 4 games
- Game folders created for future individual game screens

### Decisions made
- Simulated match for single device testing
- Socket.io real-time layer deferred to next session
- Song Association will use Genius API via server (key protected)
- Game mode voting — unanimous = that mode, split = random

### Next session
- Socket authentication (JWT → socketId stored in Redis)
- Real-time matchmaking via sockets
- Song Association game with Genius API
- Game room infrastructure

## Session 3 — [today's date]

### Goals
- [x] Socket.io server setup with http server
- [x] Socket authentication (JWT → socketId stored in Redis)
- [x] Socket connects and authenticates on login
- [x] Real-time matchmaking via sockets
- [x] match:found emitted to correct players
- [x] Both players navigate to correct game screen
- [x] Placeholder game screens created
- [x] Full match flow tested and working end to end

### What we built
- Socket.io attached to http server in server.js
- Socket authentication — JWT verified on connect, userId → socketId stored in Redis
- Socket utility file on client (connectSocket, getSocket, disconnectSocket)
- Updated matchController to use dependency injection pattern for io
- match:found event emitted to both players' sockets on match
- Both players join shared Socket.io room keyed by matchId
- HomeScreen useEffect listens for match:found and routes to correct game
- Four placeholder game screens (SongAssociation, TruthOrDare, TwoTruths, LinkMaze)
- Fixed queue persistence — users stay in queue until matched

### Tested
- Health endpoint ✅
- Socket connection and authentication ✅
- Queue endpoint ✅
- Full match flow with simulator + curl ✅
- Correct opponent username on each side ✅

### Decisions made
- Queue is persistent — users stay until matched, not removed on no match
- Socket emits to whoever has a socket (handles curl/no-socket testing)
- Each game is its own screen, no single GameScreen router
- Dev builds via EAS deferred — testing via iOS simulator + curl

### Next session
- Song Association game with Genius API
- Game mode voting (simultaneous vs chain)
- 15 second timer synced between both players
- Truth or Dare game mechanics
- Two Truths One Lie game mechanics