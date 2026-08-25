const express = require('express');
const { body } = require('express-validator');
const { askQuestion, getHistory } = require('../controllers/queryController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(protect);

router.post('/', [body('question').trim().notEmpty()], validate, askQuestion);
router.get('/history', getHistory);

module.exports = router;
