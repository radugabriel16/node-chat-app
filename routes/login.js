const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');

const {User} = require('../models/user');
const { valid } = require('joi');

const asyncMiddleware = require('../middlewares/async');

const regenerateSession = (req) =>
  new Promise((resolve, reject) =>
    req.session.regenerate(err => (err ? reject(err) : resolve()))
  );

router.get('/', (req, res) => {
    res.render('login');
});

router.post('/', asyncMiddleware(async (req, res) => {
    let {email, password} = req.body;
    email = (email || '').trim().toLowerCase();

    const user = await User.findOne({ email });
    if (!user) {
        req.session.flash = { type: 'error', text: 'Invalid email or password' };
        return res.status(303).redirect('/login');
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
        req.session.flash = { type: 'error', text: 'Invalid email or password' };
        return res.status(303).redirect('/login');
    }

    // For safety -> changes the session ID (sid)
    await regenerateSession(req);

    req.session.user = {
        id: user._id.toString(),
        username: user.username,
    };

    res.status(303).redirect('/chat-menu');
}));

module.exports = router;