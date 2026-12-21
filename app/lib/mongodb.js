import { MongoClient } from "mongodb";

let clientPromise = globalThis.mongoClientPromise;

export async function getMongoDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (!clientPromise) {
    const client = new MongoClient(uri);
    clientPromise = client.connect().catch((error) => {
      clientPromise = undefined;
      globalThis.mongoClientPromise = undefined;
      throw error;
    });
    globalThis.mongoClientPromise = clientPromise;
  }

  const client = await clientPromise;
  return client.db(process.env.MONGODB_DB || "career_board");
}
