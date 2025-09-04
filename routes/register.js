const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const _ = require('lodash');

const {User, validate} = require('../models/user');
const asyncMiddleware = require('../middlewares/async');

router.get('/', (req, res) => {
    res.render('register');
});

router.post('/', asyncMiddleware(async (req, res) => {
    let {email, username, password, confirm} = req.body;
    email = (email || '').trim().toLowerCase();
    username = (username || '').trim();

    const dataToValidate = {email, username, password};
    const {error} = validate(dataToValidate);

    if (error) {
        const msg = error.details[0].message;
        req.session.flash = { type: 'error', text: msg };
        return res.status(303).redirect('/register');
    }

    let user = await User.findOne({ email });
    if (user) {
        req.session.flash = { type: 'error', text: 'Email already registered' };
        return res.status(303).redirect('/register');
    }

    user = await User.findOne({ username });
    if (user) {
        req.session.flash = { type: 'error', text: 'Username taken' };
        return res.status(303).redirect('/register');
    }

    if (password !== confirm) {
        req.session.flash = { type: 'error', text: 'Passwords are different' };
        return res.status(303).redirect('/register');
    }

    user = new User({
        username: username,
        email: email,
        password: password
    });

    // Hashing the user password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);

    await user.save();
    req.session.flash = { type: 'success', text: 'The account was created' };

    return res.status(303).redirect('/login');
}));

module.exports = router;