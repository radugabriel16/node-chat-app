const mongoose = require('mongoose');
const Joi = require('joi');

const messageSchema = new mongoose.Schema({
    roomId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Room",
        required: true
    },
    senderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    username: {
        type: String,
        maxlength: 30,
        required: true
    },
    text: {
        type: String,
        maxlength: 5000,
        trim: true,
        required: true
    },
    editedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

const Message = mongoose.model('Message', messageSchema);

function validateMessage(messageData) {
    const schema = Joi.object({
        messageText: Joi.string().max(5000).required(),
    });

    return schema.validate(messageData, { abortEarly: false });
}

module.exports.Message = Message;
module.exports.validateMessage = validateMessage;