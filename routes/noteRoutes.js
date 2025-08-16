

const express = require('express');
const { getNoteById, updateNote, deleteNote, createNotes, getAllNotes } = require('../controllers/noteController');
const verifyJwtToken = require('../middlewares/verifyJwtToken');
const verifyRole = require('../middlewares/verifyRole');

const router = express.Router();

// student access:
router.get('/all', verifyJwtToken,verifyRole('student'), getAllNotes);

// manage notes:
router.post('/create', verifyJwtToken, verifyRole('student'), createNotes);
router.get('/:id', verifyJwtToken, getNoteById);
router.patch('/:id', verifyJwtToken, updateNote);
router.delete('/:id', verifyJwtToken, deleteNote);


module.exports = router;
