const { EmbedBuilder } = require('discord.js');
const { APP_CONFIG, SPX_TRACKING_API } = require('../appConfig');

function normalizeTrackingCode(value) {
  return (value || '').trim().toUpperCase();
}

function isValidTrackingCode(value) {
  return /^SPX[A-Z0-9]{8,}$/.test(value);
}

function formatTime(unixSeconds) {
  if (!unixSeconds) return 'unknown';
  return new Date(unixSeconds * 1000).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour12: false,
  });
}

function buildFingerprint(record) {
  if (!record) return 'no-record';
  return [
    record.tracking_code || '',
    String(record.actual_time || ''),
    (record.description || '').trim(),
    record.milestone_name || '',
  ].join('|');
}

async function fetchTracking(code) {
  const normalizedCode = normalizeTrackingCode(code);
  if (!normalizedCode) {
    throw new Error('Tracking code is required');
  }

  const url = new URL(SPX_TRACKING_API);
  url.searchParams.set('spx_tn', normalizedCode);
  url.searchParams.set('language_code', APP_CONFIG.spxLanguageCode);

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'User-Agent': 'spx-discord-tracker/1.0',
    },
  });

  if (!response.ok) {
    throw new Error(`SPX API HTTP ${response.status} for ${normalizedCode}`);
  }

  const payload = await response.json();
  if (payload.retcode !== 0) {
    throw new Error(
      `SPX API retcode=${payload.retcode} for ${normalizedCode}, message=${payload.message || ''}`
    );
  }

  const tracking = payload.data?.sls_tracking_info || {};
  const records = Array.isArray(tracking.records) ? tracking.records : [];

  return {
    inputCode: normalizedCode,
    slsTn: tracking.sls_tn || normalizedCode,
    clientOrderId: tracking.client_order_id || '',
    latest: records[0] || null,
    allRecords: records,
  };
}

function buildTrackingEmbed(title, tracking, color = '#EE4D2D') {
  const latest = tracking.latest || {};
  const description = (latest.description || 'Không rõ trạng thái').trim();

  const embed = new EmbedBuilder()
    .setTitle(`📦 ${title}`)
    .setURL(`https://spx.vn/track?${tracking.inputCode}`)
    .setColor(color)
    .addFields(
      { name: 'Mã vận đơn', value: `\`${tracking.slsTn}\``, inline: true },
      { name: 'Trạng thái', value: `**${description}**`, inline: false },
      { name: 'Thời gian', value: `🕒 ${formatTime(latest.actual_time)}`, inline: true },
      { name: 'Cột mốc', value: latest.milestone_name || 'N/A', inline: true }
    )
    .setTimestamp();

  if (tracking.clientOrderId) {
    embed.addFields({ name: 'Mã đơn hàng', value: `\`${tracking.clientOrderId}\``, inline: true });
  }

  return embed;
}

module.exports = {
  normalizeTrackingCode,
  isValidTrackingCode,
  buildFingerprint,
  fetchTracking,
  buildTrackingEmbed,
};
