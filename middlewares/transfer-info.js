const session = require('express-session');
const config = require('config');

// Creates middleware session
module.exports.configSession = function(secret) {
    return session({
        secret,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            maxAge: 1000 * 60 * 60
        }
    });
};

// Transfer flash messages to have access in views
module.exports.transferFlash = function(req, res, next) {
    res.locals.flash = req.session.flash;
    delete req.session.flash;
    next();
};
