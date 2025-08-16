const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectToDatabase = require('./db/db');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const meterialRoutes = require('./routes/meterialRoutes');
const noteRoutes = require('./routes/noteRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminRoutes = require('./routes/adminRoutes');
const studentRoutes = require('./routes/studentRoutes');
const tutorRoutes = require('./routes/tutorRoutes');
const courseRoutes = require('./routes/courseRoutes');
const jwt = require('jsonwebtoken');
const verifyFireBaseToken = require('./middlewares/verifyFireBaseToken')
const cookieParser = require("cookie-parser");

const app = express();
app.use(cors({
  // origin: process.env.CLIENT_URL, 
  origin: ['https://studyplatform-a282a.web.app',
    'http://localhost:5173'
  ],
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// 🔑 JWT issue after Firebase token
app.post("/jwt", verifyFireBaseToken, async (req, res) => {
  const email = req.tokenEmail;

  const token = jwt.sign({ email }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: "2h",
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production", // ✅ use HTTPS in prod
    sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax", // ✅ works for both dev & prod
    maxAge: 2 * 60 * 60 * 1000, // ✅ cookie valid for 2 hours
    // partitioned: true
  });

  res.send({
    success: true,
    message: "Jwt Issued",
    token,
  });
});

app.get("/", (req, res) => {
  res.send("StudyPortal server is getting hotter.");
});

// 
app.use('/auth', authRoutes);
// Users
app.use('/users', userRoutes);
app.use("/sessions", sessionRoutes);
app.use("/courses", courseRoutes);
app.use("/meterials", meterialRoutes);
app.use("/notes", noteRoutes);
app.use("/reviews", reviewRoutes);
app.use("/payments", paymentRoutes);
app.use("/admin", adminRoutes);
app.use("/student", studentRoutes);
app.use("/tutor", tutorRoutes);



app.post("/logout", (req, res) => {
  // console.log("Logout route hit");
  res.cookie("token", "",{
    maxAge: 0,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
  });
  res.send({ message: "Logged out successfully" });
});

// module.exports = app;

const PORT = process.env.PORT || 3000;

connectToDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port http://localhost:${PORT}`);
  });
});
