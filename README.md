# Hatchlings (Lab 14)

**Live website: https://hatchlings-nine.vercel.app**

A monster collection with two designs. Light mode is a simple catalogue, dark mode is a game with the same monsters.

## Run it

Install [Node.js](https://nodejs.org), then in this folder:

    npm install
    npm run dev

Open the address it prints, normally http://localhost:5173.

    npm test         tests of the game rules
    npm run build    production build

## Files

| File | Content |
|---|---|
| src/App.jsx | Saved state and switching between the modes |
| src/game.js | All rules: levels, eggs, battles, coins, badges, saving |
| src/monsters.js | The 12 monsters, their types and drawings |
| src/components/Catalogue.jsx, MonsterDialog.jsx | Light mode |
| src/components/World.jsx, Forest.jsx, Battle.jsx, Collection.jsx, Badges.jsx | Dark mode |
| src/styles.css | Both designs |
