async function getTargetChannel(client, channelId) {
  if (!channelId) return null;

  const channel = await client.channels.fetch(channelId);
  if (!channel || !channel.isTextBased()) {
    throw new Error('Configured channel is not a text channel');
  }

  return channel;
}

module.exports = {
  getTargetChannel,
};
