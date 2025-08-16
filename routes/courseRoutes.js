const express = require('express');
const {
  createCourse,
  getApprovedCourses,
  getPaginatedCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  getAllCourses,
  // approveCourse,
  getRejectedCourses,
  // getPaginatedCoursesHome,
  getCourseByIdHome,
  CourseBooking,
  getBookingCourses,
  getCourseMaterials,
  getAllCoursesApproved,
} = require('../controllers/coursesController');

const verifyJwtToken = require('../middlewares/verifyJwtToken');
const verifyRole = require('../middlewares/verifyRole');

const router = express.Router();

// Tutor-only routes
router.post('/create', verifyJwtToken, verifyRole('tutor'), createCourse);
router.get('/approved', verifyJwtToken, verifyRole('tutor'), getApprovedCourses);
router.get('/rejected', verifyJwtToken, verifyRole('tutor'), getRejectedCourses);

// Approved courses for frontend :: public
// router.get('/approvedhome', getPaginatedCoursesHome);

// Admin & Tutor access
router.get('/all', verifyJwtToken, verifyRole('admin'), getAllCourses);
// only tutor paginated
router.get('/paginated', verifyJwtToken, verifyRole('tutor'), getPaginatedCourses);
// get all approved courses
router.get('/allApCourses', getAllCoursesApproved);

// Student enrollment routes
// router.get("/enrollments", verifyJwtToken, verifyRole("student"), getEnrolledCourses);
// router.post("/enrollments", verifyJwtToken, verifyRole("student"), courseEnrollment);

// Protected routes
router.get('/:id', verifyJwtToken, getCourseById);
router.patch('/:id', verifyJwtToken, updateCourse);
router.delete('/:id', verifyJwtToken, deleteCourse);

// Public course details
router.get('/home/:id', getCourseByIdHome);

// Course materials
router.get('/:id/materials', verifyJwtToken, getCourseMaterials);

// Course approval (admin)
// router.patch('/:id/approve', verifyJwtToken, approveCourse);
router.patch('/:id/reject', verifyJwtToken, getRejectedCourses);

module.exports = router;
