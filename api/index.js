import { createApp } from "../server/app.js";
import { savesCollection } from "../server/db.js";

// Vercel runs this Express app for every address that starts with /api
export default createApp(savesCollection);
