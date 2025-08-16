const express = require('express');
const verifyJwtToken = require('../middlewares/verifyJwtToken');
const verifyRole = require('../middlewares/verifyRole');
const { getAdminStats } = require('../controllers/adminController');

const router = express.Router();


router.get("/stats", verifyJwtToken, verifyRole("admin"), getAdminStats);



module.exports = router;

