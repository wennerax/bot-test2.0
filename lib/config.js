const fs = require('fs');
const path = require('path');

// Load config.json if present
let fileConfig = {};
try {
  const cfgPath = path.join(__dirname, '..', 'config.json');
  if (fs.existsSync(cfgPath)) {
    fileConfig = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) || {};
  }
} catch (e) {
  // ignore invalid config file and continue with env vars
}

const env = process.env;

const token = env.TELEGRAM_BOT_TOKEN || fileConfig.telegramBotToken || '';
if (!token || token === 'YOUR_TELEGRAM_BOT_TOKEN') {
  console.error('Error: Telegram bot token is not set. Set TELEGRAM_BOT_TOKEN env var or update config.json.');
  process.exit(1);
}

const bannedWords = (env.BANNED_WORDS ? env.BANNED_WORDS.split(',').map(s => s.trim()).filter(Boolean) : fileConfig.bannedWords) || [];
const spamThreshold = parseInt(env.SPAM_THRESHOLD, 10) || fileConfig.spamThreshold || 5;
const spamTimeWindow = parseInt(env.SPAM_TIME_WINDOW, 10) || fileConfig.spamTimeWindow || 60000;
const persistConversations = (env.PERSIST_CONVERSATIONS === 'true') || !!fileConfig.persistConversations;
const conversationsFile = path.join(__dirname, '..', fileConfig.conversationsFile || 'conversations.json');

module.exports = {
  token,
  bannedWords,
  spamThreshold,
  spamTimeWindow,
  persistConversations,
  conversationsFile
};
