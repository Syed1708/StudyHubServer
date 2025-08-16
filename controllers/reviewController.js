const { ObjectId } = require("mongodb");
const connectToDatabase = require("../db/db");

const postReview = async (req, res) => {
  const review = req.body;

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");

    review.createdAt = new Date();

    const result = await db.collection("reviews").insertOne(review);
    res.status(201).send(result);
  } catch (err) {
    console.error("Error posting review:", err);
    res.status(500).send({ message: "Failed to post review" });
  }
};


const getSessionReviews = async (req, res) => {
  const { sessionId } = req.params;

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");

    const reviews = await db
      .collection("reviews")
      .find({ sessionId })
      .sort({ createdAt: -1 })
      .toArray();

    res.send(reviews);
  } catch (err) {
    console.error("Error fetching reviews:", err);
    res.status(500).send({ message: "Failed to fetch reviews" });
  }
};





module.exports = {
  getSessionReviews,
  postReview
};
