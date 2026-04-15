const { readConfig, writeConfig } = require('../services/storage');

const data = {
  name: 'setchannel',
  description: 'Dat channel hien tai lam noi bot gui thong bao',
};

async function execute(interaction) {
  const config = await readConfig();
  config.channelId = interaction.channelId;
  await writeConfig(config);

  await interaction.reply({
    content: `Da dat channel thong bao: <#${interaction.channelId}>`,
    ephemeral: true,
  });
}

module.exports = {
  data,
  execute,
};
