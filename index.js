import express from "express";
import { MongoClient, ObjectId } from 'mongodb';
import 'dotenv/config'
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

const client = new MongoClient(process.env.MONGODB_URI);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

const mongoClient = await connectToMongoDB();
const db = mongoClient.db("assignment_8");
const eventsCollection = db.collection("events");
const joinCollection = db.collection("join");

const verifyApi = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader !== "user logged in") {
    return res.status(401).send({ message: "Unauthorized access" });
  }
  console.log("API verified");
  next();
};

app.post("/create-event", verifyApi, async (req, res) => {
    const data = req.body;

    const result = await eventsCollection.insertOne(data);

    console.log(result);
    
    res.send(result);
});

app.get("/events", async (req, res) => {
    const result = await eventsCollection.find().toArray();
    res.send(result);
});

app.get("/events/:id", verifyApi, async (req, res) => {
    const { id } = req.params;
    const result = await eventsCollection.findOne({ _id: new ObjectId(id) });
    res.send(result);
});


app.patch("/events/:id", verifyApi, async (req, res) => {
    const { id } = req.params;
    const updateddata = req.body;
    const result = await eventsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateddata }
    )
    res.json(result);
  });

app.delete('/events/:id', verifyApi, async (req, res) => {
    const { id } = req.params;
    const result = await eventsCollection.deleteOne({ _id: new ObjectId(id) });
    res.json(result);
  });

app.post("/join-event", async (req, res) => {
    const data = req.body;

    const result = await joinCollection.insertOne(data);

    console.log(result);

    res.send(result);
});

app.get("/my-events/:email", async (req, res) => {
    const { email } = req.params;
    const result = await joinCollection.find({ userEmail: email }).toArray();
    res.send(result);
});

app.delete("/my-events/:id", async (req, res) => {
    const { id } = req.params;
    const result = await joinCollection.deleteOne({ eventId: id });
    res.send(result);
});

// http://localhost:8000/events/create-event

app.get("/", (req, res) => {
  res.send("Hello, World!");
});


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
}); 