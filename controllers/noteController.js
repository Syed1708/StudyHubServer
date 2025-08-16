const { ObjectId } = require("mongodb");
const connectToDatabase = require("../db/db");

// create by student
const createNotes = async (req, res) => {
  try {
    const { noteTitle, noteDescription, studentName, studentEmail } = req.body;

    const noteData = {
      noteTitle,
      studentName,
      studentEmail,
      noteDescription,
      createdAt: new Date(),
    };

    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const notess = db.collection("notes");
    const result = await notess.insertOne(noteData);

    res.status(201).json({
      insertedId: result.insertedId,
      message: "notes created successfully",
    });
  } catch (error) {
    console.error("Failed to create notes:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

// Get all notes

const getAllNotes = async (req, res) => {
  const { page = 1, limit = 10, search = "", studentEmail } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const query = {
      studentEmail,
      noteTitle: { $regex: search, $options: "i" },
    };



    const notes = await db
      .collection("notes")
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .toArray();

    const total = await db.collection("notes").countDocuments(query);

    res.json({
      notes,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching notess" });
  }
};
// manage

const getNoteById = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const notes = await db
      .collection("notes")
      .findOne({ _id: new ObjectId(req.params.id) });

    if (!notes) return res.status(404).json({ message: "Not found" });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: "Error fetching notes" });
  }
};

const updateNote = async (req, res) => {
  try {
    const notesId = req.params.id;
    const { _id, ...updateData } = req.body;

    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const result = await db
      .collection("notes")
      .updateOne({ _id: new ObjectId(notesId) }, { $set: updateData });

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "notes not found" });
    }

    res.json({ message: "notes updated successfully" });
  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const deleteNote = async (req, res) => {
  try {
    const client = await connectToDatabase();
    const db = client.db("studyPlatform");

    const result = await db
      .collection("notes")
      .deleteOne({ _id: new ObjectId(req.params.id) });

    // console.log(result);

    res.json({ deleted: result.deletedCount > 0 });
  } catch (err) {
    res.status(500).json({ message: "Error deleting notes" });
  }
};

module.exports = {
  getAllNotes,
  createNotes,
  getAllNotes,
  getNoteById,
  updateNote,
  deleteNote,
};
