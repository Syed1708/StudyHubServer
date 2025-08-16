

const express = require('express');
const { createSession, getApprovedSessions, getPaginatedSessions, getSessionById, updateSession, deleteSession, getAllSessions, approveSession, rejectSession, getPaginatedSessionsHome, getSessionByIdHome, sessionBooking, getBookingSessions, getSessionMaterials, getAllSessionsApproved, getRejectedSessions } = require('../controllers/sessionController');
const verifyJwtToken = require('../middlewares/verifyJwtToken');
const verifyRole = require('../middlewares/verifyRole');

const router = express.Router();

// Tutor-only routes:
router.post('/create', verifyJwtToken, verifyRole('tutor'), createSession);
router.get('/approved', verifyJwtToken, verifyRole('tutor'), getApprovedSessions); //by tutot
router.get('/rejected', verifyJwtToken, verifyRole('tutor'), getRejectedSessions); //by tutot

// approved session for frontend ::public
router.get('/approvedhome', getPaginatedSessionsHome);

// Admin & Tutor access:
router.get('/all', verifyJwtToken,verifyRole('admin'), getAllSessions);
// only tutor
router.get('/paginated', verifyJwtToken,verifyRole('tutor'), getPaginatedSessions); 
// get all apppred sessions 
router.get('/allApSessions', getAllSessionsApproved); 


// booking by student (✅ move above /:id)
router.get("/bookings", verifyJwtToken, verifyRole("student"), getBookingSessions);
router.post("/bookings", verifyJwtToken, verifyRole("student"), sessionBooking);


// protected routes:
router.get('/:id', verifyJwtToken, getSessionById);
router.patch('/:id', verifyJwtToken, updateSession);
router.delete('/:id', verifyJwtToken, deleteSession);

// student booking session for details
router.get('/home/:id', getSessionByIdHome);
// get session wise material
router.get('/:id/materials', verifyJwtToken, getSessionMaterials);

// approved session
router.patch('/:id/approve', verifyJwtToken, approveSession);
router.patch('/:id/reject', verifyJwtToken, rejectSession);

module.exports = router;
