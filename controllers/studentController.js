const connectToDatabase = require("../db/db");

const getStudentStats = async (req, res) => {
  // console.log(req.tokenEmail);
  
  const studentEmail = req.tokenEmail;
  const client = await connectToDatabase();
  const db = client.db("studyPlatform");

  const bookedSessions = await db.collection('bookings').countDocuments({ studentEmail });
  const paidSessions = await db.collection('bookings').countDocuments({ studentEmail, isPaid: true });
  const now = new Date();
  const upcomingSessions = await db.collection('bookings').countDocuments({
    studentEmail,
    sessionId: { $exists: true }
  }); // adjust if need more logic
  const reviewCount = await db.collection('reviews').countDocuments({ studentEmail });

  res.json({ bookedSessions, paidSessions, upcomingSessions, reviewCount });
};

module.exports = { getStudentStats };
