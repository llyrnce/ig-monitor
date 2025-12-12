/**
 * Replit-ready index.js
 * - Starts a tiny Express webserver for keep-alive
 * - Then requires your real bot logic from ./bot_main.js (or falls back to previous index.js contents)
 *
 * IMPORTANT:
 * If you already had an index.js that contains your bot, this file will try to require ./bot_main.js.
 * If your repo didn't have bot_main.js, this script will instead load the previous index.js contents
 * (index.js.backup) if present. See README below.
 */

require('dotenv').config();
const http = require('http');
const express = require('express');

// --- Keep-alive server (Replit uses PORT env)
const app = express();
app.get('/', (req, res) => res.send('OK'));
app.get('/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime(), time: new Date().toISOString() }));

const PORT = process.env.PORT || 3000;
const server = http.createServer(app);
server.listen(PORT, () => {
  console.log(`Keep-alive server listening on port ${PORT}`);
});

// --- Load your bot code
// Prefer bot_main.js if you created it; otherwise try to use the previous index.js backup if available.
(async () => {
  try {
    // If you created bot_main.js, use it:
    try {
      const bot = require('./bot_main.js');
      if (bot && typeof bot.start === 'function') {
        await bot.start();
      }
      console.log('Loaded bot_main.js (if present).');
      return;
    } catch (e) {
      // bot_main.js not present — fallthrough to try to load existing index.js backup
    }

    // If there's a backup (index.js.backup....), load it dynamically to preserve existing logic
    const fs = require('fs');
    const backups = fs.readdirSync(__dirname).filter(f => f.startsWith('index.js.backup'));
    if (backups.length > 0) {
      const latest = backups.sort().pop();
      console.log('Requiring previous index.js backup:', latest);
      require('./' + latest);
      return;
    }

    // If no backup found, try to require original index.js (may cause recursion if not careful)
    console.log('No bot_main.js or backup found. If your bot is in this index.js originally, create bot_main.js with your bot logic.');
  } catch (err) {
    console.error('Error when loading bot:', err && err.stack ? err.stack : err);
  }
})();

// graceful shutdown
function shutdown() {
  console.log('Shutting down keep-alive server...');
  server.close(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
