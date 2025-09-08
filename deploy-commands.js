import 'dotenv/config';
import { REST, Routes, SlashCommandBuilder } from 'discord.js';

const commands = [
  new SlashCommandBuilder()
    .setName('setbirthday')
    .setDescription('Set your birthday (YYYY-MM-DD)')
    .addStringOption(o =>
      o.setName('date').setDescription('YYYY-MM-DD').setRequired(true)
    ),
  new SlashCommandBuilder()
    .setName('setchannel')
    .setDescription('Set the channel for birthday announcements')
    .addChannelOption(o =>
      o.setName('channel').setDescription('Text channel').setRequired(true)
    ),
  new SlashCommandBuilder()
    .setName('setvideo')
    .setDescription('Set the MP4 video (URL or local path)')
    .addStringOption(o =>
      o.setName('mp4').setDescription('URL or local path to .mp4').setRequired(true)
    ),
].map(c => c.toJSON());

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

try {
  await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
  console.log('✅ Slash commands registered.');
} catch (e) {
  console.error(e);
}
