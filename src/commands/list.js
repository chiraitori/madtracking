const { readConfig } = require('../services/storage');

const data = {
  name: 'list',
  description: 'Xem danh sach ma van don dang theo doi',
};

async function execute(interaction) {
  const config = await readConfig();
  const lines = [];

  lines.push(`Channel thong bao: ${config.channelId || 'chua dat'}`);
  lines.push(`So ma dang theo doi: ${config.trackingCodes.length}`);

  if (config.trackingCodes.length > 0) {
    lines.push(config.trackingCodes.map((code, idx) => `${idx + 1}. ${code}`).join('\n'));
  }

  await interaction.reply({
    content: lines.join('\n'),
    ephemeral: true,
  });
}

module.exports = {
  data,
  execute,
};
