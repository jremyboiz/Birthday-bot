# Birthday Bot (MP4 poster)

This Discord bot posts an **MP4 video** to a configured channel and pings the user on their birthday.

## Quick start
1) Install Node 18+
2) `npm install`
3) Copy `.env.example` to `.env` and fill in:
```
DISCORD_TOKEN=YOUR_BOT_TOKEN_HERE
CLIENT_ID=YOUR_APPLICATION_ID
```
4) Register slash commands:
```
npm run deploy
```
5) Start the bot:
```
npm start
```

## Configure in Discord
- `/setchannel #your-birthday-channel`
- `/setvideo ./media/birthday.mp4` (already included in this project)
- Users run `/setbirthday 2001-05-14`

The bot runs a daily job at 9:00 AM America/Toronto.

## Notes
- If your MP4 is > the server's upload limit, host it and set `/setvideo` to the URL ending in `.mp4`.
- Birthdays are stored in `data/birthdays.json` and settings in `data/settings.json`.
