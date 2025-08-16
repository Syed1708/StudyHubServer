const { ObjectId } = require("mongodb");
const connectToDatabase = require("../db/db");

const uploadMaterial = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const materials = db.collection("materials");

    const materialData = req.body;
    // console.log(materialData);

    materialData.createdAt = new Date();
    // console.log(materialData);

    const result = await materials.insertOne(materialData);
    res.send({ insertedId: result.insertedId });
  } catch (error) {
    console.error("Upload material error:", error);
    res
      .status(500)
      .send({ message: "Failed to upload material", error: error.message });
  }
};

// manage tutor meterials
const manageMaterial = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const materials = db.collection("materials");
 
    const { tutorEmail } = req.query;
    // console.log(tutorEmail);

    const result = await materials.find({ tutorEmail: tutorEmail }).toArray();
    res.send(result);
  } catch (error) {
    console.error("Upload material error:", error);
    res
      .status(500)
      .send({ message: "Failed to upload material", error: error.message });
  }
};

// get all meterials just admin can see
const getallMaterial = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const materials = db.collection("materials");

    const result = await materials.find({}).toArray();
    res.send(result);
  } catch (error) {
    console.error("get  material error:", error);
    res
      .status(500)
      .send({ message: "Failed to get material", error: error.message });
  }
};
// deleteMaterialByAdmin
const deleteMaterialByAdmin = async (req, res) => {
  const { id } = req.params;
  const client = await connectToDatabase();
  const db = client.db("studyPlatform");
  const material = db.collection("materials");
  const result = await material.deleteOne({ _id: new ObjectId(id) });

  res.send(result);
};

// deleteMaterialBy a tutor
const deleteMaterial = async (req, res) => {
  const { id } = req.params;
  const client = await connectToDatabase();
  const db = client.db("studyPlatform");
  const material = db.collection("materials");
  const result = await material.deleteOne({ _id: new ObjectId(id) });

  res.send(result);
};

// updte by a tutor
const updateMaterial = async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  const client = await connectToDatabase();
  const db = client.db("studyPlatform");
  const material = db.collection("materials");
  const result = await material.updateOne(
    { _id: new ObjectId(id) },
    { $set: updateData }
  );
  res.send(result);
};

// get materials by sessionID wise
const sessionByMaterial = async (req, res) => {
  const client = await connectToDatabase();
  const db = client.db("studyPlatform");
  const materialCollection = db.collection("materials");
  const { sessionId } = req.params;

  try {
    const materials = await materialCollection.find({ sessionId }).toArray();

    res.status(200).json(materials);
  } catch (error) {
    console.error("Failed to fetch materials:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

module.exports = {
  uploadMaterial,
  manageMaterial,
  deleteMaterial,
  updateMaterial,
  sessionByMaterial,
  getallMaterial,
  deleteMaterialByAdmin
};
