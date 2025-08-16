

const express = require('express');
const verifyJwtToken = require('../middlewares/verifyJwtToken');
const verifyRole = require('../middlewares/verifyRole');
const { getSessionReviews, postReview } = require('../controllers/reviewController');

const router = express.Router();

// student only can post review
router.post("/", verifyJwtToken, verifyRole("student"), postReview);

// anyone can view reviews for a session
router.get("/:sessionId", getSessionReviews);




module.exports = router;
