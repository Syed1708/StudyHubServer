const { ObjectId } = require("mongodb");
const connectToDatabase = require("../db/db");

// Create course by tutor
const createCourse = async (req, res) => {
  try {
    const {
      courseTitle,
      courseDescription,
      registrationStartDate,
      registrationEndDate,
      courseStartDate,
      courseEndDate,
      courseDuration,
      tutorName,
      tutorEmail,
    } = req.body;

    const courseData = {
      courseTitle,
      tutorName,
      tutorEmail,
      courseDescription,
      registrationStartDate: new Date(registrationStartDate).toISOString(),
      registrationEndDate: new Date(registrationEndDate).toISOString(),
      courseStartDate: new Date(courseStartDate).toISOString(),
      courseEndDate: new Date(courseEndDate).toISOString(),
      courseDuration,
      registrationFee: 0,
      status: "pending",
      isPaid: false,
      createdAt: new Date(),
    };

    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const courses = db.collection("courses");
    const result = await courses.insertOne(courseData);

    res.status(201).json({
      insertedId: result.insertedId,
      message: "Course created successfully",
    });
  } catch (error) {
    console.error("Failed to create course:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Get all courses
const getAllCourses = async (req, res) => {
  const { page = 1, limit = 10, search = "", status } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const query = {
      courseTitle: { $regex: search, $options: "i" },
    };

    if (status) query.status = status;

    const courses = await db
      .collection("courses")
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    const total = await db.collection("courses").countDocuments(query);

    res.json({
      courses,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching courses" });
  }
};

// Get all approved courses
const getAllCoursesApproved = async (req, res) => {
  const { page = 1, limit = 10, search = "", option } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const query = {
      status: "approved",
      courseTitle: { $regex: search, $options: "i" },
    };

    if (option) query.isPaid = option;

    const courses = await db
      .collection("courses")
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    const total = await db.collection("courses").countDocuments(query);

    res.json({
      courses,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching courses" });
  }
};

// Get course by ID for home
const getCourseByIdHome = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const course = await db
      .collection("courses")
      .findOne({ _id: new ObjectId(req.params.id) });

    if (!course) return res.status(404).json({ message: "Not found" });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: "Error fetching course" });
  }
};

// Get paginated courses for tutor
const getPaginatedCourses = async (req, res) => {
  const { page = 1, limit = 10, search = "", status } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const tutorEmail = req.query.tutorEmail;
  if (!tutorEmail) return res.status(400).send({ message: "tutorEmail required" });

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const query = {
      tutorEmail,
      courseTitle: { $regex: search, $options: "i" },
    };

    if (status) query.status = status;

    const courses = await db
      .collection("courses")
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    const total = await db.collection("courses").countDocuments(query);

    res.json({
      courses,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching courses" });
  }
};

// Get course by ID
const getCourseById = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const course = await db
      .collection("courses")
      .findOne({ _id: new ObjectId(req.params.id) });

    if (!course) return res.status(404).json({ message: "Not found" });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: "Error fetching course" });
  }
};

// Update course
const updateCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const { _id, ...updateData } = req.body;

    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const result = await db
      .collection("courses")
      .updateOne({ _id: new ObjectId(courseId) }, { $set: updateData });

    if (result.matchedCount === 0)
      return res.status(404).json({ message: "Course not found" });

    res.json({ message: "Course updated successfully" });
  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// Delete course
const deleteCourse = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");

    const result = await db
      .collection("courses")
      .deleteOne({ _id: new ObjectId(req.params.id) });

    res.json({ deleted: result.deletedCount > 0 });
  } catch (err) {
    res.status(500).json({ message: "Error deleting course" });
  }
};

// Approve course
const getApprovedCourses = async (req, res) => {
  const { id } = req.params;
  const { status, isPaid, registrationFee } = req.body;

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");

    await db.collection("courses").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: { isPaid, status, registrationFee },
      }
    );

    res.send({ message: "Course approved" });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Approval failed" });
  }
};

// Reject course
const getRejectedCourses = async (req, res) => {
  const { id } = req.params;
  const { rejectionReason, feedback } = req.body;

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");

    const result = await db.collection("courses").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: { status: "rejected", rejectionReason, feedback },
      }
    );

    if (result.modifiedCount === 0)
      return res.status(404).json({ message: "Course not found or already rejected" });

    res.json({ message: "Course rejected successfully" });
  } catch (error) {
    console.error("Error rejecting course:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Course enrollment
// Bookings Courses
const CourseBooking = async (req, res) => {
  const booking = req.body;

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    await db.collection("bookings").insertOne(booking);

    res.status(201).json({ message: "Booking saved successfully." });
  } catch (error) {
    res.status(500).json({ message: "Failed to save booking." });
  }
};

// GET /bookings?email=student@example.com
const getBookingCourses = async (req, res) => {
  const { email } = req.query;
  console.log("Getting bookings for:", email);

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");

    const bookings = await db
      .collection("bookings")
      .find({ studentEmail: email }) // Ensure this matches actual field
      .toArray();

    res.send(bookings);
  } catch (error) {
    console.error("Error in getBookingCourses:", error);
    res.status(500).send({ message: "Failed to fetch bookings" });
  }
};

// GET /Courses/:id/materials
const getCourseMaterials = async (req, res) => {
  const { id } = req.params;

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");

    const materials = await db
      .collection("materials")
      .find({ courseId: id })
      .toArray();

    res.send(materials);
  } catch (error) {
    res.status(500).send({ message: "Failed to fetch materials" });
  }
};




module.exports = {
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
  getRejectedCourses

};

