module.exports = function(req, res, next) {
    // Verify if session is still active
    if (req.session && req.session.user) {
        next();
    } else {
        req.session.flash = { type: 'error', text: 'You have to authenticate' };
        return res.status(303).redirect('/login');
    }
};