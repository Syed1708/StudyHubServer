const { ObjectId } = require("mongodb");
const connectToDatabase = require("../db/db");

// user role
const userRole = async (req, res) => {

  const { email } = req.params;

  try {
    const client = await connectToDatabase();
    const db = client.db('studyPlatform');
    const users = db.collection('users');

    const user = await users.findOne({ email });

    if (!user) {
      return res.status(404).send({ message: 'User not found' });
    }

    return res.send({ role: user.role });
  } catch (error) {
    console.error("Error fetching role:", error);
    return res.status(500).send({ message: "Failed to fetch user role" });
  }


};

// Get all users with a specific role
const getUsersByRole = async (req, res) => {
  const { role } = req.params;

  try {
    const client = await connectToDatabase();
    const db = client.db('studyPlatform');
    const users = db.collection('users');

    const roleUsers = await users.find({ role }).toArray();

    res.send(roleUsers);
  } catch (error) {
    console.error("Error fetching users by role:", error);
    res.status(500).send({ message: "Failed to fetch users by role" });
  }
};

// Update user's role
const updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!role) {
    return res.status(400).json({ message: "New role is required" });
  }

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const users = db.collection("users");

    const result = await users.updateOne({ _id: new ObjectId(id) }, { $set: { role } });

    if (result.modifiedCount === 0) {
      return res.status(404).json({ message: "User not found or role unchanged" });
    }

    res.json({ success: true, message: `Role updated to ${role}` });
  } catch (error) {
    console.error("Error updating role:", error);
    res.status(500).json({ message: "Failed to update user role" });
  }
};

// GET /users/paginated?search=&page=1&limit=10
const getPaginatedUsers = async (req, res) => {
  const { search = "", page = 1, limit = 10 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");

    const searchRegex = new RegExp(search, "i");

    const query = {
      $or: [
        { name: { $regex: searchRegex } },
        { email: { $regex: searchRegex } },
      ],
    };

    const users = await db
      .collection("users")
      .find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    const total = await db.collection("users").countDocuments(query);

    res.json({
      users,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};






module.exports = { userRole, getUsersByRole, updateUserRole, getPaginatedUsers };
