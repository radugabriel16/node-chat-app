const express = require('express');
const router = express.Router();
const {Room, validate} = require('../models/room');
const bcrypt = require('bcrypt');
const ioModule = require('../startup/io');

const auth = require('../middlewares/auth');
const asyncMiddleware = require('../middlewares/async');

router.get('/', auth, (req, res) => {
    res.render('create-room');
});

router.post('/', auth, asyncMiddleware(async (req, res) => {
    let {roomName, password} = req.body;
    roomName = (roomName || '').trim();

    const sessionUser = req.session.user;
    const currUser = { userId: sessionUser.id, username: sessionUser.username };
    const {error} = validate({
        roomName,
        password,
        users: [currUser]
    });

    if (error) {
        const msg = error.details[0].message;
        req.session.flash = { type: 'error', text: msg };
        return res.status(303).redirect('/create-room');
    }

    let room = await Room.findOne({ name: roomName });
    if (room) {
        req.session.flash = { type: 'error', text: 'Room Name taken' };
        return res.status(303).redirect('/create-room');
    }

    room = new Room({
        name: roomName,
        password,
        users: [currUser],
        admin: currUser
    });

    // Hashing the password
    const salt = await bcrypt.genSalt(10);
    room.password = await bcrypt.hash(room.password, salt);

    await room.save();
    req.session.flash = { type: 'success', text: 'The room was created' };

    const payload = {
        roomId: String(room._id),
        name: roomName,
        adminUserId: String(room.admin.userId),
        lastMessageAt: null,
        count:  0
    };

    // Anouncing chat-menu there`s a new room
    ioModule.emitRoomCreated(payload);

    return res.status(303).redirect(`/rooms/${room._id.toString()}`);
}));

module.exports = router;