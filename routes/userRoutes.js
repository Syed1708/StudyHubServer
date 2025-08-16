const express = require('express');
const { userRole, getUsersByRole, updateUserRole, getPaginatedUsers } = require('../controllers/userController');
const verifyJwtToken = require('../middlewares/verifyJwtToken');
const verifyRole = require('../middlewares/verifyRole');

const router = express.Router();

// 

//users 
router.get('/paginated', verifyJwtToken, getPaginatedUsers);

// get user role
router.get('/:email/role', verifyJwtToken, userRole);
// Update a user's role (e.g. PUT /users/role/user@email.com) //update user role
router.patch("/:id/role", verifyJwtToken, verifyRole("admin"), updateUserRole);

// Get users by role (e.g., /users/role/admin)
router.get('/role/:role', verifyJwtToken, verifyRole('admin'),getUsersByRole);



module.exports = router;
