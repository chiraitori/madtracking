require('dotenv').config();

const { Client, GatewayIntentBits, Events } = require('discord.js');
const {
  DISCORD_TOKEN,
  DISCORD_GUILD_ID,
  APP_CONFIG,
  assertConfig,
} = require('./appConfig');
const { commandDefinitions, commandHandlers } = require('./commands');
const { ensureDataFiles } = require('./services/storage');
const { checkAndNotify } = require('./services/checker');

async function registerCommands(client) {
  if (DISCORD_GUILD_ID) {
    const guild = await client.guilds.fetch(DISCORD_GUILD_ID);
    await guild.commands.set(commandDefinitions);
    console.log(`Registered slash commands for guild ${DISCORD_GUILD_ID}`);
    return;
  }

  await client.application.commands.set(commandDefinitions);
  console.log('Registered global slash commands');
}

async function handleInteraction(interaction) {
  if (!interaction.isChatInputCommand()) return;

  const handler = commandHandlers.get(interaction.commandName);
  if (!handler) return;

  await handler(interaction);
}

async function main() {
  assertConfig();
  await ensureDataFiles();

  const client = new Client({ intents: [GatewayIntentBits.Guilds] });

  client.on(Events.InteractionCreate, async (interaction) => {
    try {
      await handleInteraction(interaction);
    } catch (error) {
      console.error('Interaction error:', error);
      if (interaction.isRepliable()) {
        const content = 'Bot gap loi khi xu ly lenh.';
        if (interaction.deferred || interaction.replied) {
          await interaction.editReply(content).catch(() => null);
        } else {
          await interaction.reply({ content, ephemeral: true }).catch(() => null);
        }
      }
    }
  });

  client.once(Events.ClientReady, async (readyClient) => {
    console.log(`Discord bot online: ${readyClient.user.tag}`);

    try {
      await registerCommands(client);
    } catch (error) {
      console.error('Failed to register slash commands:', error);
    }

    try {
      await checkAndNotify(client);
    } catch (error) {
      console.error('Initial check failed:', error);
    }

    const intervalMs = APP_CONFIG.pollIntervalMinutes * 60 * 1000;
    setInterval(async () => {
      try {
        await checkAndNotify(client);
      } catch (error) {
        console.error('Periodic check failed:', error);
      }
    }, intervalMs);
  });

  await client.login(DISCORD_TOKEN);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
