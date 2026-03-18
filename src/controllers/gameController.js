const { encrypt, decrypt } = require('../crypto/encrypt');


const RAW_ANSWERS = {
    1: 'cien',
    2: 'szyfrogram',
    3: 'agent',
    4: 'widmo',
    5: 'darknet',
    6: 'kameleon'
};

const MAX_LEVEL = Object.keys(RAW_ANSWERS).length;

const ENCRYPTED_ANSWERS = Object.fromEntries(
    Object.entries(RAW_ANSWERS).map(([level, answer]) => [level, encrypt(answer)])
);

function getCompletedLevel(req) {
    if (typeof req.session.completedLevel !== 'number') {
        req.session.completedLevel = 0;
    }
    return req.session.completedLevel;
}

exports.start = (req, res) => {
    const completedLevel = getCompletedLevel(req);
    if (completedLevel >= MAX_LEVEL) return res.redirect('/game/win');
    res.redirect('/game/level/' + (completedLevel + 1));
};

exports.showLevel = (req, res) => {
    const level = parseInt(req.params.num);
    if (isNaN(level) || level < 1 || level > MAX_LEVEL) return res.redirect('/game');

    const completedLevel = getCompletedLevel(req);

    // Blokuj dostęp do poziomów których nie odblokowano
    if (level > completedLevel + 1) {
        return res.redirect('/game/level/' + (completedLevel + 1));
    }

    if (level === 6) {
        // Hex for "kameleon"; clue is now hidden in browser cookies.
        res.cookie('node_trace', '6b616d656c656f6e', { maxAge: 7 * 24 * 60 * 60 * 1000 });
    } else {
        res.clearCookie('node_trace');
    }

    res.render('pages/game/level' + level, { level, error: null });
};

exports.submitAnswer = (req, res) => {
    const level = parseInt(req.params.num);
    if (isNaN(level) || level < 1 || level > MAX_LEVEL) return res.redirect('/game');

    const answer = (req.body.answer || '').toLowerCase().trim();
    const expected = decrypt(ENCRYPTED_ANSWERS[level]);

    if (answer === expected) {
        req.session.completedLevel = Math.max(getCompletedLevel(req), level);
        if (level === MAX_LEVEL) return res.redirect('/game/win');
        return res.redirect('/game/level/' + (level + 1));
    }

    res.render('pages/game/level' + level, {
        level,
        error: 'Nieprawidłowe hasło. Przeszukaj dokładniej...'
    });
};

exports.win = (req, res) => {
    if (getCompletedLevel(req) < MAX_LEVEL) return res.redirect('/game');
    res.render('pages/game/win');
};

exports.resetProgress = (req, res) => {
    req.session.completedLevel = 0;
    res.clearCookie('node_trace');
    res.redirect('/game');
};
