const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    if (!req.session) {
        throw new Error("No session found");
    }

    // Destroying the session
    req.session.destroy(err => {
        if (err) {
            throw new Error("ERROR: Couldn`t delete the session");
        }
        res.clearCookie("connect.sid");
        res.redirect("/login");
    });
});

module.exports = router;