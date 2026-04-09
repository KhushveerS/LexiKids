# LexKids

A gamified financial literacy platform for kids, built with React + Node.js.

## Tech Stack

**Client:** React 19, TypeScript, Vite, Tailwind CSS, Zustand, Socket.io-client, LiveKit

**Server:** Node.js, Express 5, TypeScript, MongoDB (Mongoose), Socket.io, OpenAI, LiveKit, node-cron

---

## Project Structure

```
├── client/   # React frontend (Vite)
└── server/   # Express backend (Node.js)
```

---

## Getting Started

### Prerequisites

- Node.js >= 18
- MongoDB instance (local or Atlas)
- OpenAI API key
- LiveKit server credentials

### 1. Clone the repo

```bash
git clone https://github.com/your-username/lexkids.git
cd lexkids
```

### 2. Setup the server

```bash
cd server
npm install
cp .env.example .env   # fill in your env vars
npm run dev
```

### 3. Setup the client

```bash
cd client
npm install
cp .env.example .env   # fill in your env vars
npm run dev
```

---

## Environment Variables

### Server (`server/.env`)

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
OPENAI_API_KEY=your_openai_api_key
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
LIVEKIT_URL=your_livekit_url
```

### Client (`client/.env`)

```env
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
VITE_LIVEKIT_URL=your_livekit_url
```

---

## Scripts

### Server

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with nodemon |
| `npm run build` | Compile TypeScript |
| `npm start` | Run compiled output |

### Client

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

---

## API Routes

| Prefix | Description |
|---|---|
| `/auth` | Authentication |
| `/user` | User profile |
| `/gamification` | XP, badges, leaderboard |
| `/worlds` | Learning worlds |
| `/quiz` | Quiz engine |
| `/scenario` | Scenario-based learning |
| `/story` | Story library |
| `/cards` | Micro cards |
| `/game/swipe` | Swipe game |
| `/game/wwyd` | What Would You Do game |
| `/game/mythbuster` | Myth Buster game |
| `/companion` | Lexi AI companion |
| `/roleplay` | Role-play sessions |
| `/avatar` | Avatar customization |
| `/voice` | Voice features (LiveKit) |
| `/learning` | Adaptive learning path |
| `/certificate` | Certificates |

---

## License

MIT
