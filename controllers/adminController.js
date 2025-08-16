const { ObjectId } = require("mongodb");
const connectToDatabase = require("../db/db");

const getAdminStats = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");

    const usersCollection = db.collection("users");
    const sessionsCollection = db.collection("sessions");
    const materialsCollection = db.collection("materials");

    // Total Users
    const totalUsers = await usersCollection.countDocuments();

    // Users by role
    const rolesAggregation = await usersCollection.aggregate([
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 }
        }
      }
    ]).toArray();

    const usersByRole = rolesAggregation.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    // Total Sessions
    const totalSessions = await sessionsCollection.countDocuments();

    // Total Materials
    const totalMaterials = await materialsCollection.countDocuments();

    // Sessions by status
    const statusAggregation = await sessionsCollection.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]).toArray();

    const sessionsByStatus = statusAggregation.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    res.send({
      totalUsers,
      usersByRole,
      totalSessions,
      totalMaterials,
      sessionsByStatus,
    });

  } catch (error) {
    console.error("Admin dashboard error:", error);
    res.status(500).send({ message: "Failed to load dashboard stats." });
  }
};

module.exports = { getAdminStats };
