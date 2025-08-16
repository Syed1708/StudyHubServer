const express = require('express');
const { } = require('../controllers/userController');
const verifyJwtToken = require('../middlewares/verifyJwtToken');
const verifyRole = require('../middlewares/verifyRole');
const { createPayment, paymentIntent, completePayment } = require('../controllers/paymentController');

const router = express.Router();

router.post('/create-intent', verifyJwtToken, paymentIntent);
router.post('/create', verifyJwtToken, createPayment);

router.post('/complete', verifyJwtToken, completePayment);




module.exports = router;

