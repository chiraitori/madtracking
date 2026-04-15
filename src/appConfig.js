const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const DISCORD_GUILD_ID = process.env.DISCORD_GUILD_ID || '';

const APP_CONFIG = {
  pollIntervalMinutes: Number(process.env.POLL_INTERVAL_MINUTES || 10),
  spxLanguageCode: process.env.SPX_LANGUAGE_CODE || 'vi',
  sendInitialStatus:
    (process.env.SEND_INITIAL_STATUS || 'true').toLowerCase() === 'true',
};

const SPX_TRACKING_API =
  'https://spx.vn/shipment/order/open/order/get_order_info';

function assertConfig() {
  if (!DISCORD_TOKEN) {
    throw new Error('Missing required env: DISCORD_TOKEN');
  }

  if (
    !Number.isFinite(APP_CONFIG.pollIntervalMinutes) ||
    APP_CONFIG.pollIntervalMinutes < 1
  ) {
    throw new Error('POLL_INTERVAL_MINUTES must be a number >= 1');
  }
}

module.exports = {
  DISCORD_TOKEN,
  DISCORD_GUILD_ID,
  APP_CONFIG,
  SPX_TRACKING_API,
  assertConfig,
};
