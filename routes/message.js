const express = require('express');
const router = express.Router();
const {Room} = require('../models/room');
const {Message, validateMessage} = require('../models/message');
const ioModule = require('../startup/io');

const asyncMiddleware = require('../middlewares/async');
const auth = require('../middlewares/auth');
const existMessage = require('../middlewares/exist_message');

router.get('/:id/delete', [auth, existMessage], asyncMiddleware(async (req, res) => {
    const message = await Message.findById(req.params.id);
    res.render('delete-message', { message, roomId: message.roomId });
}));

router.post('/:id/delete', [auth, existMessage], asyncMiddleware(async (req, res) => {
    const message = await Message.findById(req.params.id);

    await Message.findByIdAndDelete(message._id);

    // Updating the last message -> penultimate message becoming the last
    const lastMessage = await Message.findOne({ roomId: message.roomId }).sort({ createdAt: -1 });

    await Room.findByIdAndUpdate(message.roomId, {
        $inc: { messageCount: -1 },
        $set: { lastMessageAt: lastMessage ? lastMessage.createdAt : null }
    });

    // Anouncing the deleted message in the room
    ioModule.emitDeleteMessage(message.roomId, { _id: String(message._id) });

    // Anouncing chat-menu to update the last-message
    ioModule.emitRoomLastMessage(
      message.roomId,
      lastMessage ? lastMessage.createdAt.toISOString() : null,
      lastMessage ? lastMessage.text : null
    );

    return res.status(303).redirect(`/rooms/${message.roomId}`);
}));

router.get('/:id/edit', [auth, existMessage], asyncMiddleware(async (req, res) => {
    const message = await Message.findById(req.params.id);
    res.render('edit-message', { message, roomId: message.roomId });
}));

router.post('/:id/edit', [auth, existMessage], asyncMiddleware(async (req, res) => {
    const {messageText} = req.body;
    const {error} = validateMessage({ messageText });

    if (error) {
        const msg = error.details[0].message;
        req.session.flash = { type: 'error', text: msg };
        return res.status(303).redirect(`/message/${req.params.id}/edit`);
    }

    const message = await Message.findByIdAndUpdate(req.params.id, {
        $set: {
            text: messageText,
            // Marking as edited
            editedAt: new Date()
        }
    }, { new: true });

    // Anouncing the edited message in the room
    ioModule.emitEditMessage(message.roomId, {
        _id: String(message._id),
        text: message.text,
        editedAt: message.editedAt.toISOString()
    });

    return res.status(303).redirect(`/rooms/${message.roomId}`);
}));

module.exports = router;