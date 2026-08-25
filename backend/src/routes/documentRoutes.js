const express = require('express');
const { body } = require('express-validator');
const { createDocument, listDocuments, deleteDocument } = require('../controllers/documentController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();
router.use(protect);

router.get('/', listDocuments);
router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('text').trim().isLength({ min: 20 }).withMessage('Document text must be at least 20 characters'),
  ],
  validate,
  createDocument
);
router.delete('/:id', deleteDocument);

module.exports = router;
