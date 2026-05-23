import { Client, GatewayIntentBits, AttachmentBuilder } from "discord.js";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "dotenv";

config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const WELCOME_CHANNEL_ID = process.env.WELCOME_CHANNEL_ID || "1456911651419717815";
const BG_PATH = path.join(__dirname, "assets", "welcome-bg.jpg");

if (!DISCORD_TOKEN) {
  console.error("❌  DISCORD_TOKEN is missing. Add it to your .env file.");
  process.exit(1);
}

async function generateWelcomeImage(member) {
  const WIDTH = 900;
  const HEIGHT = 350;

  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext("2d");

  // Background
  const bg = await loadImage(BG_PATH);
  ctx.drawImage(bg, 0, 0, WIDTH, HEIGHT);

  // Dark overlay so text is readable
  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Fetch avatar
  const avatarUrl = member.user.displayAvatarURL({ extension: "png", size: 128 });
  const avatarImg = await loadImage(avatarUrl);

  const AVATAR_SIZE = 110;
  const avatarCX = WIDTH / 2;
  const avatarCY = 35 + AVATAR_SIZE / 2;

  // White circle border
  ctx.save();
  ctx.beginPath();
  ctx.arc(avatarCX, avatarCY, AVATAR_SIZE / 2 + 5, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();

  // Circular avatar clip
  ctx.save();
  ctx.beginPath();
  ctx.arc(avatarCX, avatarCY, AVATAR_SIZE / 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(avatarImg, avatarCX - AVATAR_SIZE / 2, 35, AVATAR_SIZE, AVATAR_SIZE);
  ctx.restore();

  const memberCount = member.guild.memberCount;
  const username = member.user.username;

  // Welcome line 1
  ctx.font = "bold 38px Sans";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.shadowColor = "rgba(0,0,0,0.8)";
  ctx.shadowBlur = 8;
  ctx.fillText(`Welcome @${username}`, WIDTH / 2, 35 + AVATAR_SIZE + 55);

  // Welcome line 2
  ctx.font = "bold 34px Sans";
  ctx.fillText("to Zeqa Bedfight Tiers", WIDTH / 2, 35 + AVATAR_SIZE + 100);

  // Member count (gold)
  ctx.font = "bold 24px Sans";
  ctx.fillStyle = "#f1c40f";
  ctx.shadowBlur = 6;
  ctx.fillText(`Member #${memberCount.toLocaleString()}`, WIDTH / 2, 35 + AVATAR_SIZE + 150);

  return canvas.toBuffer("image/png");
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers],
});

client.once("clientReady", () => {
  console.log(`✅  Bot logged in as ${client.user.tag}`);
});

client.on("guildMemberAdd", async (member) => {
  try {
    const channel = member.guild.channels.cache.get(WELCOME_CHANNEL_ID);
    if (!channel || !channel.isTextBased()) {
      console.warn(`⚠️  Welcome channel ${WELCOME_CHANNEL_ID} not found or not text-based.`);
      return;
    }

    const imageBuffer = await generateWelcomeImage(member);
    const attachment = new AttachmentBuilder(imageBuffer, { name: "welcome.png" });

    await channel.send({
      content: `Welcome <@${member.user.id}> to **Zeqa Bedfight Tiers**! 🎮`,
      files: [attachment],
    });

    console.log(`✅  Welcomed ${member.user.tag} (Member #${member.guild.memberCount})`);
  } catch (err) {
    console.error("❌  Failed to send welcome message:", err);
  }
});

client.login(DISCORD_TOKEN);
