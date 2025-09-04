const express = require('express');
const router = express.Router();
const {Room} = require('../models/room');
const bcrypt = require('bcrypt');

const auth = require('../middlewares/auth');
const existRoom = require('../middlewares/exist_room');
const asyncMiddleware = require('../middlewares/async');

router.get('/:id', [auth, existRoom], (req, res) => {
    res.render('join-room', { roomId: req.params.id });
});

router.post('/:id', [auth, existRoom], asyncMiddleware(async (req, res) => {
    let room = await Room.findById(req.params.id);

    // Comparing the introduced password with the hashed one
    const validPassword = await bcrypt.compare(req.body.password, room.password);

    if (!validPassword) {
        req.session.flash = { type: 'error', text: 'Invalid password' };
        return res.status(303).redirect('/chat-menu');
    }

    const sessionUser = req.session.user;
    const currUser = { userId: sessionUser.id, username: sessionUser.username };

    // New active user to the room
    const updated = await Room.findByIdAndUpdate(room._id, {
        $addToSet: { users: currUser }
    }, { new: true });

    req.session.flash = { type: 'success', text: 'You joined successfully' };

    return res.status(303).redirect(`/rooms/${room._id.toString()}`);
}));

module.exports = router;