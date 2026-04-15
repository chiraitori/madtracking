const { ApplicationCommandOptionType } = require('discord.js');
const { readConfig } = require('../services/storage');
const {
  normalizeTrackingCode,
  fetchTracking,
  formatShortTrackingStatus,
} = require('../services/tracking');

const data = {
  name: 'check',
  description: 'Kiem tra trang thai hien tai',
  options: [
    {
      name: 'code',
      description: 'De trong de check toan bo ma da reg',
      type: ApplicationCommandOptionType.String,
      required: false,
    },
  ],
};

async function execute(interaction) {
  await interaction.deferReply({ ephemeral: true });

  const codeArg = interaction.options.getString('code');
  const requestedCode = codeArg ? normalizeTrackingCode(codeArg) : null;

  const config = await readConfig();
  const codes = requestedCode ? [requestedCode] : config.trackingCodes;

  if (codes.length === 0) {
    await interaction.editReply('Chua co ma nao duoc dang ky. Dung /reg truoc.');
    return;
  }

  const results = [];
  for (const code of codes) {
    try {
      const tracking = await fetchTracking(code);
      results.push(formatShortTrackingStatus(tracking));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      results.push(`${code} - Loi: ${message}`);
    }
  }

  await interaction.editReply(results.join('\n'));
}

module.exports = {
  data,
  execute,
};
