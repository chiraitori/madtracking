const reg = require('./reg');
const unreg = require('./unreg');
const list = require('./list');
const setchannel = require('./setchannel');
const check = require('./check');

const commands = [reg, unreg, list, setchannel, check];

const commandDefinitions = commands.map((command) => command.data);
const commandHandlers = new Map(
  commands.map((command) => [command.data.name, command.execute])
);

module.exports = {
  commandDefinitions,
  commandHandlers,
};
