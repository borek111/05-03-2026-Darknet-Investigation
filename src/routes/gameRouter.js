const router = require('express').Router();
const controller = require('../controllers/gameController');

router.get('/', controller.start);
router.get('/reset', controller.resetProgress);

router.get('/level/:num', controller.showLevel);
router.post('/level/:num', controller.submitAnswer);

router.get('/win', controller.win);

module.exports = router;
