const jwt = require('jsonwebtoken');

function verifyJwtToken(req, res, next) {
  const token = req?.cookies?.token;
  // console.log("verify token from cookie", token);
  
  if (!token) {
    return res.status(401).send({ message: "unauthorized access" });
  }
  jwt.verify(token, process.env.JWT_ACCESS_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).send({ message: "unauthorized access" });
    }
    req.decoded = decoded;
    req.tokenEmail = decoded.email;
    next();
  });
};

module.exports = verifyJwtToken;