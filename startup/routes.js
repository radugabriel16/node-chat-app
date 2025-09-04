const express = require('express');

const home = require('../routes/home');
const login = require('../routes/login');
const register = require('../routes/register');
const chat_menu = require('../routes/chat_menu');
const logout = require('../routes/logout');
const create_room = require('../routes/create_room');
const join_room = require('../routes/join_room');
const lobby = require('../routes/lobby');
const leave_room = require('../routes/leave_room');
const message = require('../routes/message');

const error = require('../middlewares/error');

module.exports = function(app) {
    // Parsing the request
    app.use(express.urlencoded({ extended: true }));
    app.use(express.json());

    // Routing logic
    app.use('/', home);
    app.use('/login', login);
    app.use('/register', register);
    app.use('/chat-menu', chat_menu);
    app.use('/logout', logout);
    app.use('/create-room', create_room);
    app.use('/join-room', join_room);
    app.use('/rooms', lobby);
    app.use('/leave-room', leave_room);
    app.use('/message', message);

    app.use(error);
};