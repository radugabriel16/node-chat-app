const mongoose = require('mongoose');
const Joi = require('joi');

const userSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    username: {
        type: String,
        required: true
    }
}, { _id: false });

const roomSchema = new mongoose.Schema({
    name: {
        type: String,
        minlength: 5,
        maxlength: 30,
        required: true
    },
    password: {
        type: String,
        minlength: 5,
        maxlength: 1024,
        required: true
    },
    users: {
        type: [userSchema],
        required: true
    },
    admin: {
        type: userSchema,
        required: true
    },
    lastMessageAt: Date,
    messageCount: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

const Room = mongoose.model('Room', roomSchema);

const userJoi = Joi.object({
    userId: Joi.string().hex().length(24).required(),
    username: Joi.string().min(5).max(30).required(),
});

function validateRoom(roomData) {
    const schema = Joi.object({
        roomName: Joi.string().min(5).max(30).required(),
        password: Joi.string().min(5).max(1024).required(),
        users: Joi.array().items(userJoi).min(1).required()
    });

    return schema.validate(roomData, { abortEarly: false });
}

module.exports.Room = Room;
module.exports.validate = validateRoom;