const express = require("express");
const { getTutorStats } = require("../controllers/tutorController");
const verifyJwtToken = require("../middlewares/verifyJwtToken");
const verifyRole = require("../middlewares/verifyRole");

const router = express.Router();

router.get("/stats", verifyJwtToken, verifyRole("tutor"), getTutorStats);

module.exports = router;
