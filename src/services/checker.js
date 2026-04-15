const { APP_CONFIG } = require('../appConfig');
const { readConfig, readState, writeState } = require('./storage');
const {
  fetchTracking,
  buildFingerprint,
  buildTrackingEmbed,
} = require('./tracking');
const { getTargetChannel } = require('./discordChannel');

async function checkAndNotify(client) {
  const config = await readConfig();
  const trackingCodes = config.trackingCodes;

  if (trackingCodes.length === 0) {
    console.log('No tracking codes registered yet. Use /reg in Discord.');
    return;
  }

  let channel = null;
  if (config.channelId) {
    try {
      channel = await getTargetChannel(client, config.channelId);
    } catch (error) {
      console.error('Failed to fetch notification channel:', error);
    }
  }

  const state = await readState();

  for (const code of trackingCodes) {
    try {
      const tracking = await fetchTracking(code);
      const latest = tracking.latest;
      const newFingerprint = buildFingerprint(latest);
      const oldFingerprint = state[code]?.fingerprint;
      const firstSeen = !state[code];

      if (channel && firstSeen && APP_CONFIG.sendInitialStatus) {
        const embed = buildTrackingEmbed(`SPX Khởi Tạo: ${code}`, tracking, '#00B0FF');
        await channel.send({ embeds: [embed] });
      } else if (channel && !firstSeen && oldFingerprint !== newFingerprint) {
        const embed = buildTrackingEmbed(`Cập nhật SPX: ${code}`, tracking, '#EE4D2D');
        await channel.send({ embeds: [embed] });
      }

      state[code] = {
        fingerprint: newFingerprint,
        lastStatus: (latest?.description || '').trim(),
        trackingCode: latest?.tracking_code || '',
        milestoneName: latest?.milestone_name || '',
        actualTime: latest?.actual_time || 0,
        slsTn: tracking.slsTn,
        updatedAt: Date.now(),
      };

      console.log(
        `[${new Date().toISOString()}] ${code}: ${state[code].lastStatus || 'N/A'}`
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unknown error while fetching SPX';
      console.error(`[${new Date().toISOString()}] ${code}: ${message}`);

      if (channel) {
        await channel.send(`SPX check failed for ${code}: ${message}`);
      }
    }
  }

  await writeState(state);
}

module.exports = {
  checkAndNotify,
};
