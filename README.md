# Telegram Moderation Bot

Setup:

1. Install dependencies:

```bash
npm install
```

2. Set your bot token (recommended):

Windows (PowerShell):

```powershell
$env:TELEGRAM_BOT_TOKEN = "<your-token-here>"
npm start
```

Or export on other systems and run:

```bash
export TELEGRAM_BOT_TOKEN="<your-token-here>"
npm start
```

Notes:
- Bot must be admin in a group to delete messages and restrict members.
- Configure `bannedWords`, `spamThreshold`, and `spamTimeWindow` in `index.js` as needed.

Configuration:

- The bot reads `config.json` by default. You can edit `config.json` to set `telegramBotToken`, `bannedWords`, `spamThreshold`, `spamTimeWindow`, and conversation persistence options.
- Environment variables override `config.json`:
	- `TELEGRAM_BOT_TOKEN` — bot token
	- `BANNED_WORDS` — comma-separated banned words
	- `SPAM_THRESHOLD` — number of messages in the time window considered spam
	- `SPAM_TIME_WINDOW` — time window in milliseconds
	- `PERSIST_CONVERSATIONS` — set to `true` to persist conversation state to `conversations.json`

	When `PERSIST_CONVERSATIONS` (or `persistConversations` in `config.json`) is enabled, the bot will load `conversations.json` at startup and save updates to it automatically.

	Important: the bot now requires a valid token. If no token is found in `TELEGRAM_BOT_TOKEN` or `config.json`, the bot will log an error and exit. Provide the token via environment variable for safety.
# bot-test2.0