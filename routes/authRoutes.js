const express = require('express');
const { upsertUser, upsertUserPublic, loginUser } = require('../controllers/authController');
const verifyJwtToken = require('../middlewares/verifyJwtToken');

const router = express.Router();

//Upsert user info in DB (after Firebase login & JWT issued)
router.post('/login', loginUser);
router.post('/social-login', upsertUser);
// for register new user
router.post('/register', upsertUserPublic);


module.exports = router;
