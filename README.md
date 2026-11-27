# ⚔️ CodeVersus 

## Live Demo
[View Project](https://codeversus-project.vercel.app/)

CodeVersus is a competitive programming platform designed to bring real-time one-versus-one coding battles into a single environment. It allows students to compete against opponents by solving the same programming challenges within a fixed time limit. The platform features a modern dark interface, a competitive dashboard, and a focused coding environment designed to deliver an engaging programming experience.

The website includes an interactive coding arena, problem selection, matchmaking simulation, countdown timer, integrated Monaco code editor, programming language selection, code execution controls, leaderboard, player profiles, and match history. Its responsive interface and streamlined navigation provide a smooth experience across different screens.

CodeVersus demonstrates practical frontend development concepts, including React.js component architecture, state management, interactive UI development, code editor integration, and responsive web design. Built using React.js, JavaScript, CSS, and Monaco Editor, the project provides a foundation for integrating FastAPI, WebSockets, Firebase Firestore, and Judge0 API to enable real-time multiplayer coding competitions and automated code evaluation.

## Project Structure

```
CodeVersus/
│
├── public/
│
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── styles.css
│   │
│   ├── components/
│   │   ├── Dashboard.jsx
│   │   ├── Navbar.jsx
│   │   ├── Matchmaking.jsx
│   │   ├── BattleArena.jsx
│   │   ├── CodeEditor.jsx
│   │   ├── Leaderboard.jsx
│   │   ├── MatchHistory.jsx
│   │   └── Profile.jsx
│   │
│   ├── data/
│   │   └── problems.js
│   │
│   └── assets/
│
├── backend/
│
├── index.html
├── package.json
├── package-lock.json
├── vercel.json
├── .gitignore
└── README.md
```