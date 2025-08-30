import "dotenv/config";
import express, { Express, Request, Response } from "express";
import { MongoClient } from "mongodb";
import { callAgent } from "./agent";

const app: Express = express();

import cors from "cors";
app.use(cors());
app.use(express.json());

const client = new MongoClient(process.env.MONGODB_ATLAS_URI as string);

async function startServer() {
  try {
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log("You successfully conncted to MongoDb !!");

    app.get("/", (req, res) => {
      res.send("Langgrapg agent server");
    });

    app.post("/chat", async (req, res) => {
      const intialMessage = req.body.intialMessage;
      const threadId = Date.now().toString();
      console.log(intialMessage);

      try {
        const response = await callAgent(client, intialMessage, threadId);
        res.json({ threadId, response });
      } catch (error) {
        console.error("Error starting conversation", error);
        res.status(500).json({ error: "Internal server has occured" });
      }
    });

    app.post("/chat/:threadId", async (req, res) => {
      const { threadId } = req.params;
      const { message } = req.body;

      try {
        const response = await callAgent(client, message, threadId);
      } catch (error) {
        console.log("Error in chat:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    });

    const PORT = process.env.PORT || 8000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Error connecting to MongoDB", error);
  }
}

startServer();
