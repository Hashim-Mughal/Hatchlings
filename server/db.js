import { MongoClient } from "mongodb";

let connection;

// one connection is shared by all requests
export async function savesCollection() {
    if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
    if (!connection) {
        connection = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 }).connect();
        // after a failed connection the next request tries again
        connection.catch(() => { connection = undefined; });
    }
    const client = await connection;
    return client.db("hatchlings").collection("saves");
}
