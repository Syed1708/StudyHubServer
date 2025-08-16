const connectToDatabase = require("../db/db");

const getTutorStats = async (req, res) => {

  const tutorEmail = req.tokenEmail;
  const client = await connectToDatabase();
  const db = client.db("studyPlatform");

  const totalSessions = await db.collection('sessions').countDocuments({ tutorEmail });
  const activeSessions = await db.collection('sessions').countDocuments({ tutorEmail, status: 'approved' });
  const materialCount = await db.collection('materials').countDocuments({ tutorEmail });
  const reviewCount = await db.collection('reviews').countDocuments({ sessionId: { $in: (await db.collection('sessions').find({ tutorEmail }).project({_id:1}).toArray()).map(s => s._id.toString()) }});

  res.json({ totalSessions, activeSessions, materialCount, reviewCount });
};

module.exports = { getTutorStats };
