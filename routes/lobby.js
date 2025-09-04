const express = require('express');
const router = express.Router();
const {Room} = require('../models/room');
const {Message, validateMessage} = require('../models/message');
const ioModule = require('../startup/io');

const auth = require('../middlewares/auth');
const existRoom = require('../middlewares/exist_room');
const asyncMiddleware = require('../middlewares/async');

router.get('/:id', [auth, existRoom], asyncMiddleware(async (req, res) => {
    const room = await Room.findById(req.params.id);
    const user = req.session.user;
    const currUser = { userId: user.id, username: user.username };

    const updated = await Room.findByIdAndUpdate(
        room._id,
        { $addToSet: { users: currUser } },
        { new: true }
    );

    const isAdmin = updated.admin.userId.toString() === req.session.user.id;
    const messages = await Message.find({ roomId: room._id }).sort({ createdAt: 1 });

    res.render('lobby', {
        roomName: updated.name,
        isAdmin,
        users: updated.users || [],
        username: user.username,
        roomId: updated._id.toString(),
        messages
    });
}));

router.post('/:id', [auth, existRoom], asyncMiddleware(async (req, res) => {
    const room = await Room.findById(req.params.id);
    const user = req.session.user;

    const {messageText} = req.body;
    const {error} = validateMessage({ messageText });

    if (error) {
        const msg = error.details[0].message;
        req.session.flash = { type: 'error', text: msg };
        return res.status(303).redirect(`/rooms/${req.params.id}`);
    }

    const message = new Message({
        roomId: room._id,
        senderId: user.id,
        text: messageText,
        username: user.username
    });

    await message.save();
    await Room.findByIdAndUpdate(room._id, {
        $set: { lastMessageAt: message.createdAt },
        $inc: { messageCount: 1 }
    });

    // Anouncing room there`s a new message
    ioModule.emitNewMessage(room._id, {
        _id: String(message._id),
        username: message.username,
        text: message.text,
        createdAt: message.createdAt.toISOString()
    });

    // Anouncing chat-menu to update the last-message
    ioModule.emitRoomLastMessage(room._id, message.createdAt.toISOString(), message.text);

    return res.status(303).redirect(`/rooms/${req.params.id}`);
}));

router.get('/:id/delete', [auth, existRoom], asyncMiddleware(async (req, res) => {
    const room = await Room.findById(req.params.id);

    res.render('delete-room', { roomName: room.name, roomId: room._id });
}));

router.post('/:id/delete', [auth, existRoom], asyncMiddleware(async (req, res) => {
    const room = await Room.findById(req.params.id);

    // Deleting room and all messages corresponding to it
    await Message.deleteMany({ roomId: room._id });
    await Room.findByIdAndDelete(room._id);

    // Anouncing chat-menu a room doesn`t exist anymore
    ioModule.emitRoomRemoved(room._id);

    // Anouncing the users from the lobby -> they will be redirected
    req.app.get('io').to(String(room._id)).emit('room-deleted', { roomId: String(room._id) });

    return res.status(303).redirect(`/chat-menu`);
}));

module.exports = router;