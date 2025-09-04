const config = require('config');
const express = require('express');
const logger = require('./logger');

const app = express();

const http = require('http');
const server = http.createServer(app);
const { Server } = require('socket.io');
const io = new Server(server);
app.set('io', io);

const ioModule = require('./startup/io');
ioModule.init(io);

app.set('view engine', 'pug');
app.set('views', './views');
app.use(express.static('public'));

require('./startup/logger')();
require('./startup/config')(app);
require('./startup/db')();
require('./startup/routes')(app);

const port = process.env.PORT || config.get('port');
server.listen(port, () => logger.info(`Listening on port ${port}...`));

module.exports = server;