const express = require('express');
const router = express.Router();
const {Room} = require('../models/room');

const auth = require('../middlewares/auth');
const exist_room = require('../middlewares/exist_room');
const asyncMiddleware = require('../middlewares/async');

router.post('/:id', [auth, exist_room], asyncMiddleware(async (req, res) => {
    const {roomId} = req.body;
    const currUser = req.session.user;

    // Extracting user from the active users from that room
    const room = await Room.findByIdAndUpdate(roomId, {
        $pull: {
            users: { userId: currUser.id }
        }
    }, { new: true });

    req.session.flash = { type: 'success', text: 'You left the room' };

    return res.status(303).redirect('/chat-menu');
}));

module.exports = router;