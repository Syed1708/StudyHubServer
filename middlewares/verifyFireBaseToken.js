const admin = require("../config/firebase");


async function verifyFireBaseToken (req, res, next) {
  const authHeader = req.headers?.authorization;
  // console.log(authHeader);

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).send({ message: "unauthorized access" });
  }

  const token = authHeader.split(" ")[1];
  // console.log(token);

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    // console.log('decoded token', decoded);
    req.tokenEmail = decoded.email;
    // console.log("decoded email", decoded.email);

    next();
  } catch (error) {
    // console.error("Token verification failed:", error);
    return res.status(401).send({ message: "unauthorized access" });
  }
};

module.exports = verifyFireBaseToken;