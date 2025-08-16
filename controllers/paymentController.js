const { ObjectId } = require("mongodb");
const connectToDatabase = require("../db/db");
const stripe = require('stripe')(process.env.PAYMENT_GATEWAY_KEY);
  // POST: Create Stripe payment intent
const paymentIntent = async (req, res) => {
    const { amountInCents } = req.body;
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency: 'usd',
        payment_method_types: ['card'],
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error) {
      console.error('Stripe error:', error);
      res.status(500).json({ error: error.message });
    }
  }

  // POST: Record payment and update session
  const createPayment = async (req, res) => {
    try {
      const { sessionId, email, amount, paymentMethod, transactionId } = req.body;

    const client = await connectToDatabase();
    const db = client.db("studyPlatform");
    const sessionsCollection = db.collection("sessions");
    const paymentsCollection = db.collection("payments");
    
      const updateResult = await sessionsCollection.updateOne(
        { _id: new ObjectId(sessionId) },
        {
          $set: {
            payment_status: true,
          }
        }
      );

      if (updateResult.modifiedCount === 0) {
        return res.status(404).send({ message: 'Session not found or already paid' });
      }

      const paymentDoc = {
        sessionId,
        email,
        amount,
        paymentMethod,
        transactionId,
        paidAt: new Date(),
      };

      const paymentResult = await paymentsCollection.insertOne(paymentDoc);

      res.status(201).send({
        message: 'Payment recorded and session marked as paid',
        insertedId: paymentResult.insertedId,
      });

    } catch (error) {
      console.error('Payment error:', error);
      res.status(500).send({ message: 'Failed to record payment' });
    }
  }

  const completePayment = async (req, res) => {
  const { sessionId,sessionTitle, email, amount, paymentMethod, transactionId } = req.body;

  const client = await connectToDatabase();
  const db = client.db("studyPlatform");
  const sessionsCollection = db.collection("sessions");
  const paymentsCollection = db.collection("payments");
  const bookingsCollection = db.collection("bookings");

  const session = client.startSession();

  try {
    await session.withTransaction(async () => {
      // 1. Check if already booked
      const existingBooking = await bookingsCollection.findOne({
        sessionId,
        studentEmail: email
      });

      if (existingBooking) {
        throw new Error("Session already booked by this user.");
      }

      // 2. Create booking
      await bookingsCollection.insertOne({
        sessionId,
        sessionTitle,
        studentEmail: email,
        isPaid: true,
        price: amount,
        bookingDate: new Date().toISOString()
      });

      // 3. Create payment
      await paymentsCollection.insertOne({
        sessionId,
        sessionTitle,
        email,
        amount,
        paymentMethod,
        transactionId,
        paidAt: new Date(),
      });

      // 4. Update session's payment_status
      await sessionsCollection.updateOne(
        { _id: new ObjectId(sessionId) },
        { $set: { payment_status: true } }
      );
    });

    res.status(200).send({ message: "Payment and booking recorded successfully." });
  } catch (err) {
    console.error("Transaction error:", err.message);
    res.status(500).send({ message: "Failed to complete payment and booking." });
  } finally {
    await session.endSession();
  }
};


module.exports = {
  paymentIntent,
  createPayment,
  completePayment
};
