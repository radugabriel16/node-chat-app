# Node Chat (Express + Pug + Socket.IO)

Chat app with login/register, private rooms, editable/deletable messages, live updates (Socket.IO),
and tests (Jest + Supertest).

## Demo

![Demo – Node Chat](demo.gif)

## Tech stack
- **Backend:** Node.js, Express, Socket.IO
- **Views:** Pug
- **DB:** MongoDB (Mongoose)
- **Auth & Sessions:** express-session
- **Validation:** Joi
- **Testing:** Jest + Supertest
- **Logging:** winston

## Features
- Register/Login
- Create/Join private rooms (with password)
- Send / Edit / Delete messages
- Live updates (messages, users online, room counters, last message)
- Flash messages
- Basic tests for authentication/creating-rooms

## Quickstart (local)
```bash
cp .env.example .env   # setting APP_SESSION_SECRET, MONGO_URI, PORT if needed
npm i
npm run dev            # or npm start

# App: http://localhost:3000 -> or your personal choice for PORT

