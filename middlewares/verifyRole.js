const connectToDatabase = require('../db/db');

const verifyRole = (requiredRole) => {
  return async (req, res, next) => {
    try {
      const client = await connectToDatabase();
      const db = client.db('studyPlatform');
      const users = db.collection('users');

      const email = req.tokenEmail;
      const user = await users.findOne({ email });
      // console.log(user);
      

      if (!user || user.role !== requiredRole) {
        return res.status(403).send({ message: "Forbidden: role mismatch" });
      }

      next();
    } catch (err) {
      res.status(500).send({ message: "Role check error", error: err.message });
    }
  };
};

module.exports = verifyRole;
