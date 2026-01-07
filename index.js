const fs = require('fs');
const path = require('path');
const TelegramBot = require('node-telegram-bot-api');

const config = require('./lib/config');
const { token, bannedWords, spamThreshold, spamTimeWindow, persistConversations, conversationsFile } = config;

let userMessages = {};

if (persistConversations) {
  try {
    if (fs.existsSync(conversationsFile)) {
      const raw = fs.readFileSync(conversationsFile, 'utf8');
      userMessages = JSON.parse(raw) || {};
    }
  } catch (e) {
    console.error('Failed to load conversations file:', e.message || e);
    userMessages = {};
  }
}

function saveConversations() {
  if (!persistConversations) return;
  try {
    fs.writeFileSync(conversationsFile, JSON.stringify(userMessages, null, 2), 'utf8');
  } catch (e) {
    console.error('Failed to save conversations:', e.message || e);
  }
}

const bot = new TelegramBot(token, { polling: true });

function containsBannedWords(text) {
  const lowerText = (text || '').toLowerCase();
  return bannedWords.some(word => lowerText.includes(word));
}

bot.on('message', async (msg) => {
  const chatId = msg.chat && msg.chat.id;
  const userId = msg.from && msg.from.id;
  const text = msg.text || '';

  if (!chatId || !userId) return;

  try {
    if (containsBannedWords(text)) {
      if (msg.message_id) {
        try { await bot.deleteMessage(chatId, msg.message_id); } catch (e) { /* ignore */ }
      }

      if (msg.chat && (msg.chat.type === 'group' || msg.chat.type === 'supergroup')) {
        try {
          await bot.restrictChatMember(chatId, userId, {
            permissions: { can_send_messages: false },
            until_date: Math.floor(Date.now() / 1000) + 3600
          });
        } catch (e) {
          console.error('Failed to restrict member:', e.message || e);
        }
      }

      await bot.sendMessage(chatId, `Пользователь ${msg.from.first_name || 'пользователь'} был временно ограничен за запрещенные слова.`);
      return;
    }

    if (!userMessages[userId]) {
      userMessages[userId] = [];
    }


    userMessages[userId].push({ time: Date.now(), message: text });

    userMessages[userId] = userMessages[userId].filter(m => (Date.now() - m.time) < spamTimeWindow);
    saveConversations();

    if (userMessages[userId].length > spamThreshold) {
      if (msg.chat && (msg.chat.type === 'group' || msg.chat.type === 'supergroup')) {
        try {
          await bot.restrictChatMember(chatId, userId, {
            permissions: { can_send_messages: false },
            until_date: Math.floor(Date.now() / 1000) + 3600
          });
        } catch (e) {
          console.error('Failed to restrict member for spam:', e.message || e);
        }
      }

      await bot.sendMessage(chatId, `Пользователь ${msg.from.first_name || 'пользователь'} был временно ограничен за спам 🤢`);
      userMessages[userId] = [];
      saveConversations();
    }
  } catch (err) {
    console.error('Error handling message:', err);
  }
});
