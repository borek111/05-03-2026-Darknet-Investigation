require('dotenv').config();
const express = require('express');
const session = require('express-session');
const layouts = require('express-ejs-layouts');
const path = require('path');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(layouts);
app.set('layout', 'layouts/main');

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.urlencoded({ extended: true }));

const secretKey = process.env.SESSION_SECRET || 'dev';

app.use(session({
    secret: secretKey,
    resave: false,
    saveUninitialized: false
}));

app.use((req, res, next) => {
    res.locals.session = req.session;
    next();
});

app.get('/', (req, res) => {
    res.redirect('/game');
});

app.use('/game', require('./routes/gameRouter'));

app.use(require('./middleware/notFound'));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Serwer uruchomiony na http://localhost:${PORT}`);
});
