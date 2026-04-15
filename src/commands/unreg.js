const { ApplicationCommandOptionType } = require('discord.js');
const { readConfig, writeConfig, readState, writeState } = require('../services/storage');
const { normalizeTrackingCode } = require('../services/tracking');

const data = {
  name: 'unreg',
  description: 'Huy theo doi ma van don SPX',
  options: [
    {
      name: 'code',
      description: 'Ma van don can huy',
      type: ApplicationCommandOptionType.String,
      required: true,
    },
  ],
};

async function execute(interaction) {
  const code = normalizeTrackingCode(interaction.options.getString('code', true));
  const config = await readConfig();

  if (!config.trackingCodes.includes(code)) {
    await interaction.reply({
      content: `${code} chua duoc dang ky.`,
      ephemeral: true,
    });
    return;
  }

  config.trackingCodes = config.trackingCodes.filter((item) => item !== code);
  await writeConfig(config);

  const state = await readState();
  if (state[code]) {
    delete state[code];
    await writeState(state);
  }

  await interaction.reply({
    content: `Da huy theo doi ${code}.`,
    ephemeral: true,
  });
}

module.exports = {
  data,
  execute,
};
