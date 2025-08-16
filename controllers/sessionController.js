const { ObjectId } = require("mongodb");
const connectToDatabase = require("../db/db");

// create by tutor
const createSession = async (req, res) => {
  try {
    const {
      sessionTitle,
      sessionDescription,
      registrationStartDate,
      registrationEndDate,
      classStartDate,
      classEndDate,
      sessionDuration,
      tutorName,
      tutorEmail,
    } = req.body;

    const sessionData = {
      sessionTitle,
      tutorName,
      tutorEmail,
      sessionDescription,
      registrationStartDate: new Date(registrationStartDate).toISOString(),
      registrationEndDate: new Date(registrationEndDate).toISOString(),
      classStartDate: new Date(classStartDate).toISOString(),
      classEndDate: new Date(classEndDate).toISOString(),
      sessionDuration,
      registrationFee: 0,
      status: "pending",
      isPaid: false,
      createdAt: new Date(),
    };

    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const sessions = db.collection("sessions");
    const result = await sessions.insertOne(sessionData);

    res.status(201).json({
      insertedId: result.insertedId,
      message: "Session created successfully",
    });
  } catch (error) {
    console.error("Failed to create session:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Get all sessions ()

const getAllSessions = async (req, res) => {
  const { page = 1, limit = 10, search = "", status } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const query = {
      sessionTitle: { $regex: search, $options: "i" },
    };

    if (status) {
      query.status = status;
    }

    const sessions = await db
      .collection("sessions")
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    const total = await db.collection("sessions").countDocuments(query);

    res.json({
      sessions,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching sessions" });
  }
};

// get all sessions with condition approved
const getAllSessionsApproved = async (req, res) => {
  const { page = 1, limit = 10, search = "", option } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const query = {
      status: 'approved',
      sessionTitle: { $regex: search, $options: "i" },
    };

    if (option) {
      query.isPaid = option;
    }

    const sessions = await db
      .collection("sessions")
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    const total = await db.collection("sessions").countDocuments(query);

    res.json({
      sessions,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching sessions" });
  }
};

// for home

const getSessionByIdHome = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const session = await db
      .collection("sessions")
      .findOne({ _id: new ObjectId(req.params.id) });

    if (!session) return res.status(404).json({ message: "Not found" });
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: "Error fetching session" });
  }
};
// manage
const getPaginatedSessions = async (req, res) => {
  const { page = 1, limit = 10, search = "", status } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const tutorEmail = req.query.tutorEmail;
  // console.log(tutorEmail);

  if (!tutorEmail) {
    return res
      .status(400)
      .send({ message: "tutorEmail query parameter is required" });
  }

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const query = {
      tutorEmail,
      sessionTitle: { $regex: search, $options: "i" },
    };

    if (status) {
      query.status = status; // exact match
    }

    const sessions = await db
      .collection("sessions")
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    const total = await db.collection("sessions").countDocuments(query);

    res.json({
      sessions,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching sessions" });
  }
};

const getSessionById = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const session = await db
      .collection("sessions")
      .findOne({ _id: new ObjectId(req.params.id) });

    if (!session) return res.status(404).json({ message: "Not found" });
    res.json(session);
  } catch (err) {
    res.status(500).json({ message: "Error fetching session" });
  }
};

const updateSession = async (req, res) => {
  try {
    const sessionId = req.params.id;
    const { _id, ...updateData } = req.body;

    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const result = await db
      .collection("sessions")
      .updateOne({ _id: new ObjectId(sessionId) }, { $set: updateData });

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.json({ message: "Session updated successfully" });
  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const deleteSession = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");

    const result = await db
      .collection("sessions")
      .deleteOne({ _id: new ObjectId(req.params.id) });

    // console.log(result);

    res.json({ deleted: result.deletedCount > 0 });
  } catch (err) {
    res.status(500).json({ message: "Error deleting session" });
  }
};
// approved settions
const getApprovedSessions = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const studySessions = db.collection("sessions");

    const tutorEmail = req.query.tutorEmail;

    if (!tutorEmail) {
      return res
        .status(400)
        .send({ message: "tutorEmail query parameter is required" });
    }

    const sessions = await studySessions
      .find({ tutorEmail, status: "approved" })
      .toArray();
    // console.log(sessions);

    res.send(sessions);
  } catch (error) {
    console.error("Error fetching approved sessions:", error);
    res.status(500).send({
      message: "Failed to fetch approved sessions",
      error: error.message,
    });
  }
};
// get all reject settions by tutor
const getRejectedSessions = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const studySessions = db.collection("sessions");

    const tutorEmail = req.query.tutorEmail;

    if (!tutorEmail) {
      return res
        .status(400)
        .send({ message: "tutorEmail query parameter is required" });
    }

    const sessions = await studySessions
      .find({ tutorEmail, status: "rejected" })
      .toArray();
    // console.log(sessions);

    res.send(sessions);
  } catch (error) {
    console.error("Error fetching rejected sessions:", error);
    res.status(500).send({
      message: "Failed to fetch rejected sessions",
      error: error.message,
    });
  }
};

// approveSession by tutor
const approveSession = async (req, res) => {
  const { id } = req.params;
  const { status, isPaid, registrationFee } = req.body;

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");

    await db.collection("sessions").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          isPaid,
          status,
          registrationFee,
        },
      }
    );

    res.send({ message: "Session approved" });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Approval failed" });
  }
};

const getPaginatedSessionsHome = async (req, res) => {
  const { page = 1, limit = 6, search = "" } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const query = {
      status: "approved",
      sessionTitle: { $regex: search, $options: "i" },
    };

    const sessions = await db
      .collection("sessions")
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    const total = await db.collection("sessions").countDocuments(query);

    res.json({
      sessions,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching sessions" });
  }
};

// reject session with reason and feedback
const rejectSession = async (req, res) => {
  const sessionId = req.params.id;
  const { rejectionReason, feedback } = req.body;

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const sessionsCollection = db.collection("sessions");
    const result = await sessionsCollection.updateOne(
      { _id: new ObjectId(sessionId) },
      {
        $set: {
          status: "rejected",
          rejectionReason,
          feedback,
        },
      }
    );

    if (result.modifiedCount === 0) {
      return res.status(404).json({ message: "Session not found or already rejected" });
    }

    res.json({ message: "Session rejected successfully" });
  } catch (error) {
    console.error("Error rejecting session:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};



// Bookings sessions
const sessionBooking = async (req, res) => {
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
const getBookingSessions = async (req, res) => {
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
    console.error("Error in getBookingSessions:", error);
    res.status(500).send({ message: "Failed to fetch bookings" });
  }
};

// GET /sessions/:id/materials
const getSessionMaterials = async (req, res) => {
  const { id } = req.params;

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");

    const materials = await db
      .collection("materials")
      .find({ sessionId: id })
      .toArray();

    res.send(materials);
  } catch (error) {
    res.status(500).send({ message: "Failed to fetch materials" });
  }
};




module.exports = {
  createSession,
  getApprovedSessions,
  getPaginatedSessions,
  getSessionById,
  updateSession,
  deleteSession,
  getAllSessions,
  approveSession,
  rejectSession,
  getPaginatedSessionsHome,
  getSessionByIdHome,
  sessionBooking,
  getBookingSessions,
  getSessionMaterials,
  getAllSessionsApproved,
  getRejectedSessions

};
