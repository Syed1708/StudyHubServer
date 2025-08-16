

const express = require('express');
const { uploadMaterial, manageMaterial, updateMaterial, deleteMaterial, sessionByMaterial, getallMaterial, deleteMaterialByAdmin } = require('../controllers/meterialController');
const verifyJwtToken = require('../middlewares/verifyJwtToken');
const verifyRole = require('../middlewares/verifyRole');

const router = express.Router();

// for admin
router.get('/admin-manage', verifyJwtToken,verifyRole('admin'), getallMaterial);
router.delete('/admin/:id', verifyJwtToken,verifyRole('admin'), deleteMaterialByAdmin);
// show all for turor
router.get('/manage', verifyJwtToken,verifyRole('tutor'), manageMaterial);
router.get('/by-session/:sessionID', verifyJwtToken,verifyRole('tutor'), sessionByMaterial);
// upload meterials
router.post('/upload', verifyJwtToken,verifyRole('tutor'), uploadMaterial);
router.put('/:id', verifyJwtToken,verifyRole('tutor'), updateMaterial);
router.delete('/:id', verifyJwtToken,verifyRole('tutor', 'admin'), deleteMaterial);



module.exports = router;
