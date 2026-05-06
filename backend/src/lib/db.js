import mongoose from "mongoose"; // Import the Mongoose library for interacting with MongoDB

import { ENV } from "./env.js"; // Import environment variables from the local env helper

export const connectDB = async () => { // Define and export an asynchronous function to connect to the database
  try { // Start a try-catch block to handle database connection errors
    if (!ENV.DB_URL) { // Check if the database URL is missing from the environment variables
      throw new Error("DB_URL is not defined in environment variables"); // Throw an error if the database URL is not provided
    }
    const conn = await mongoose.connect(ENV.DB_URL, { family: 4 }); // Attempt to connect to MongoDB using the provided URL and force IPv4
    console.log("✅ Connected to MongoDB:", conn.connection.host); // Log a success message including the database host name
  } catch (error) { // Catch any errors that occur during the connection attempt
    console.error("❌ Error connecting to MongoDB", error); // Log the connection error message to the console
    process.exit(1); // Terminate the process with a failure code (1) to indicate a critical error
  }
}; // End of the connectDB function definition

