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
