const { ApplicationCommandOptionType } = require('discord.js');
const { readConfig } = require('../services/storage');
const {
  normalizeTrackingCode,
  fetchTracking,
  buildTrackingEmbed,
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
  const embeds = [];
  
  for (const code of codes) {
    try {
      const tracking = await fetchTracking(code);
      const embed = buildTrackingEmbed(`Trạng thái SPX: ${code}`, tracking, '#00B0FF');
      
      if (embeds.length < 10) {
        embeds.push(embed);
      } else {
        results.push(`*(Bỏ qua hiển thị cho mã ${code} vì quá giới hạn 10 embeds)*`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      results.push(`**${code}** - Lỗi: ${message}`);
    }
  }

  const replyOpts = {};
  if (embeds.length > 0) replyOpts.embeds = embeds;
  if (results.length > 0) replyOpts.content = results.join('\n');
  if (!replyOpts.embeds && !replyOpts.content) replyOpts.content = 'Không có dữ liệu.';

  await interaction.editReply(replyOpts);
}

module.exports = {
  data,
  execute,
};
