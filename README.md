# Hatchlings (Lab 14)

**Live website: https://hatchlings-nine.vercel.app**

A monster collection with two designs. Light mode is a simple catalogue, dark mode is a game with the same monsters.

Built with the MERN stack: MongoDB, Express, React and Node.js. Every player gets a save code, which opens the same game on another device.

## Run it

Install [Node.js](https://nodejs.org), then in this folder:

    npm install
    npm run dev

Open the address it prints, normally http://localhost:5173.

    npm test         tests of the game rules and the API
    npm run build    production build

## Database

Copy `.env.example` to `.env` and put in a MongoDB connection string. On Vercel, add the same `MONGODB_URI` under Environment Variables. Without it the game still runs, but saves only in the browser.

| Request | Purpose |
|---|---|
| GET /api/save | Load the game of a save code |
| PUT /api/save | Save the game, unless a newer one is stored |

The save code is sent in the `x-save-code` header.

## Files

| File | Content |
|---|---|
| api/index.js | Starts the Express app on Vercel |
| server/app.js, server/saves.js | Express app, routes and checks |
| server/db.js | MongoDB connection |
| src/cloud.js, src/code.js | Sends the game to the API, save codes |
| src/App.jsx | Saved state and switching between the modes |
| src/game.js | All rules: levels, eggs, battles, coins, badges, saving |
| src/monsters.js | The 12 monsters, their types and drawings |
| src/components/Catalogue.jsx, MonsterDialog.jsx | Light mode |
| src/components/World.jsx, Forest.jsx, Battle.jsx, Collection.jsx, Badges.jsx, SaveCode.jsx | Dark mode |
| src/styles.css | Both designs |
