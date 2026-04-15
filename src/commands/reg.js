const { ApplicationCommandOptionType } = require('discord.js');
const { readConfig, writeConfig, readState, writeState } = require('../services/storage');
const {
  normalizeTrackingCode,
  isValidTrackingCode,
  fetchTracking,
  buildFingerprint,
} = require('../services/tracking');

const data = {
  name: 'reg',
  description: 'Dang ky ma van don SPX de theo doi',
  options: [
    {
      name: 'code',
      description: 'VD: SPXVN062778604134',
      type: ApplicationCommandOptionType.String,
      required: true,
    },
  ],
};

async function execute(interaction) {
  const code = normalizeTrackingCode(interaction.options.getString('code', true));
  if (!isValidTrackingCode(code)) {
    await interaction.reply({
      content: `Ma khong hop le: ${code}`,
      ephemeral: true,
    });
    return;
  }

  await interaction.deferReply({ ephemeral: true });

  let tracking;
  try {
    tracking = await fetchTracking(code);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    await interaction.editReply(`Khong the reg ${code}: ${message}`);
    return;
  }

  const config = await readConfig();
  if (config.trackingCodes.includes(code)) {
    await interaction.editReply(`${code} da duoc dang ky truoc do.`);
    return;
  }

  config.trackingCodes.push(code);
  await writeConfig(config);

  const state = await readState();
  const latest = tracking.latest;
  state[code] = {
    fingerprint: buildFingerprint(latest),
    lastStatus: (latest?.description || '').trim(),
    trackingCode: latest?.tracking_code || '',
    milestoneName: latest?.milestone_name || '',
    actualTime: latest?.actual_time || 0,
    slsTn: tracking.slsTn,
    updatedAt: Date.now(),
  };
  await writeState(state);

  await interaction.editReply(
    `Da reg ${code}. Trang thai hien tai: ${(latest?.description || 'Khong ro').trim()}`
  );
}

module.exports = {
  data,
  execute,
};
