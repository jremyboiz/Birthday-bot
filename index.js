// index.js
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { Client, GatewayIntentBits, Partials, Events } from 'discord.js';
import cron from 'node-cron';
import { DateTime } from 'luxon';

const DATA_DIR = path.resolve('data');
const BIRTHDAYS_PATH = path.join(DATA_DIR, 'birthdays.json');
const SETTINGS_PATH = path.join(DATA_DIR, 'settings.json');

function readJson(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); }
  catch { return fallback; }
}
function writeJson(p, obj) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(obj, null, 2));
}

let birthdays = readJson(BIRTHDAYS_PATH, {});       // { userId: "YYYY-MM-DD" }
let settings  = readJson(SETTINGS_PATH, {
  announcementChannelId: "",
  video: "./media/birthday.mp4"
});

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.GuildMember]
});

client.once(Events.ClientReady, (c) => {
  console.log(`✅ Logged in as ${c.user.tag}`);

  // Daily at 9:00 AM America/Toronto
  cron.schedule('0 9 * * *', () => {
    checkAndCelebrate();
  }, { timezone: 'America/Toronto' });
});

async function checkAndCelebrate() {
  if (!settings.announcementChannelId || !settings.video) {
    console.log('ℹ️ Skipping: announcement channel or video not set.');
    return;
  }
  const channel = await client.channels.fetch(settings.announcementChannelId).catch(() => null);
  if (!channel || !channel.isTextBased?.()) {
    console.log('⚠️ Configured announcement channel is invalid.');
    return;
  }

  const today = DateTime.now().setZone('America/Toronto').toISODate(); // YYYY-MM-DD
  const mmdd = today.slice(5); // MM-DD

  const matches = Object.entries(birthdays)
    .filter(([, iso]) => typeof iso === 'string' && iso.slice(5) === mmdd)
    .map(([userId]) => userId);

  if (matches.length === 0) {
    console.log('🎈 No birthdays today.');
    return;
  }

  for (const userId of matches) {
    const content = `🎂 Happy Birthday <@${userId}>!`;
    try {
      await channel.send({ content, files: [settings.video] });
      console.log(`🎉 Celebrated ${userId}`);
    } catch (e) {
      console.error(`Failed to send video for ${userId}:`, e);
    }
  }
}

// Slash command handlers
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'setbirthday') {
    const date = interaction.options.getString('date', true); // YYYY-MM-DD
    const dt = DateTime.fromISO(date, { zone: 'America/Toronto' });
    if (!dt.isValid) return interaction.reply({ content: '❌ Invalid date. Use YYYY-MM-DD.', ephemeral: true });

    birthdays[interaction.user.id] = dt.toISODate();
    writeJson(BIRTHDAYS_PATH, birthdays);
    return interaction.reply({ content: `✅ Birthday set to **${dt.toISODate()}**.`, ephemeral: true });
  }

  if (interaction.commandName === 'setchannel') {
    const channel = interaction.options.getChannel('channel', true);
    if (!channel.isTextBased?.()) {
      return interaction.reply({ content: '❌ Please choose a text channel.', ephemeral: true });
    }
    settings.announcementChannelId = channel.id;
    writeJson(SETTINGS_PATH, settings);
    return interaction.reply({ content: `✅ Announcements will go to ${channel}.`, ephemeral: true });
  }

  if (interaction.commandName === 'setvideo') {
    const mp4 = interaction.options.getString('mp4', true);
    if (!mp4.toLowerCase().endsWith('.mp4')) {
      return interaction.reply({ content: '❌ Must end with `.mp4`.', ephemeral: true });
    }
    settings.video = mp4;
    writeJson(SETTINGS_PATH, settings);
    return interaction.reply({ content: `✅ Video set to \`${mp4}\`.`, ephemeral: true });
  }
});

client.login(process.env.DISCORD_TOKEN);
