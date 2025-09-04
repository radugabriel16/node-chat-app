const config = require('config');
const { configSession, transferFlash } = require('../middlewares/transfer-info');

module.exports = function(app) {
    let secret = '';
     try {
        secret = config.get('sessionSecret');
    } catch (e) { // The key doesn`t exist
        secret = '';
    }

    if (!secret)
        throw new Error('FATAL ERROR: sessionSecret is not defined.');

    const sessionMiddleware = configSession(secret);
    app.use(sessionMiddleware);
    app.use(transferFlash);
}