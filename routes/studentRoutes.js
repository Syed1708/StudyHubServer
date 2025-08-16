const express = require("express");
const { getStudentStats } = require("../controllers/studentController");
const verifyJwtToken = require("../middlewares/verifyJwtToken");
const verifyRole = require("../middlewares/verifyRole");

const router = express.Router();

router.get("/stats", verifyJwtToken, verifyRole("student"), getStudentStats);

module.exports = router;


