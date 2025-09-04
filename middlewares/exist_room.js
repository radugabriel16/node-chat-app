const {Room} = require('../models/room');

module.exports = async function(req, res, next) {
    const room = await Room.findById(req.params.id);
    if (!room) {
        req.session.flash = { type: 'error', text: 'Room doesn`t exist anymore.' };
        return res.status(303).redirect('/chat-menu');
    } else{
        next();
    }
};