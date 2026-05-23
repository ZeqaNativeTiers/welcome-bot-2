# Zeqa Bedfight Tiers — Welcome Bot

Sends a custom Minecraft-themed welcome image to your Discord channel whenever someone joins.

## Requirements

- Node.js 18 or higher
- npm

## Setup

1. Copy `.env.example` to `.env` and fill in your bot token:
   ```
   cp .env.example .env
   ```

2. Edit `.env`:
   ```
   DISCORD_TOKEN=your_bot_token_here
   WELCOME_CHANNEL_ID=1456911651419717815
   ```

3. Install dependencies:
   ```
   npm install
   ```

4. Start the bot:
   ```
   npm start
   ```

## Discord Developer Portal

Make sure your bot has the **Server Members Intent** enabled:

1. Go to https://discord.com/developers/applications
2. Select your app → Bot tab
3. Under **Privileged Gateway Intents**, enable **Server Members Intent**
4. Save

## What the welcome image looks like

- 900×350px Minecraft shaders background
- New member's avatar in a circular frame, centered
- "Welcome @username to Zeqa Bedfight Tiers" in bold white text
- "Member #X" in gold text
