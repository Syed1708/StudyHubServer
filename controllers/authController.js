const connectToDatabase = require("../db/db");

// login new user
const loginUser = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const users = db.collection("users");

    const { email } = req.body;

    if (!email) {
      return res.status(400).send({ message: "Email is required" });
    }

    const user = await users.findOne({ email });

    if (!user) {
      return res
        .status(401)
        .send({ message: "User not registered. Please register first." });
    }

    // Update last_log_in
    await users.updateOne(
      { email },
      { $set: { last_log_in: new Date().toISOString() } }
    );

    res.send({ success: true, message: "Login successful", user });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "DB error", error: err.message });
  }
};

// social login
const upsertUser = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const users = db.collection("users");

    const { name, email, photoURL } = req.body;
    const role = req.body.role || "student";

    if (!email) {
      return res.status(400).send({ message: "Email is required" });
    }

    const user = { name, email, photo: photoURL, role };

    const result = await users.updateOne(
      { email },
      { $setOnInsert: user },
      { upsert: true }
    );

    res.send({ success: true, message: "User upserted", result });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "DB error", error: err.message });
  }
};

// new register user
const upsertUserPublic = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const users = db.collection("users");

    const { name, email, photoURL, role, created_at } = req.body;
    // const role = req.body.role || "student";

    const user = { 
      name, 
      email, 
      photo: photoURL, 
      role, 
      created_at,
      last_log_in: new Date().toISOString() 
    };

    const userExists = await users.findOne({ email });
    if (userExists) {
      return res.send({ message: "User already exists", inserted: false });
    }

    const result = await users.insertOne(user);
    res.send({ message: "User created", inserted: true, result });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "DB error", error: err.message });
  }
};

module.exports = { loginUser, upsertUser, upsertUserPublic };
