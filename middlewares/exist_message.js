const {Message} = require('../models/message');

module.exports = async function(req, res, next) {
    const message = await Message.findById(req.params.id);
    if (!message) {
        req.session.flash = { type: 'error', text: 'Message doesn`t exist anymore.' };
        return res.status(303).redirect('/chat-menu');
    } else{
        next();
    }
};