import dotenv from "dotenv"; // Import the dotenv package to load environment variables from a .env file

dotenv.config({ quiet: true }); // Load the environment variables from .env into process.env, suppressing errors if the file is missing

export const ENV = { // Export a constant object named ENV that contains all configuration settings
  PORT: process.env.PORT || 5000, // The port the server will listen on, defaulting to 5000 if not specified
  DB_URL: process.env.DB_URL, // The connection string for the database
  NODE_ENV: process.env.NODE_ENV, // The current environment (e.g., development, production)
  CLIENT_URL: process.env.CLIENT_URL, // The URL of the frontend application for CORS and redirects
  STREAM_API_KEY: process.env.STREAM_API_KEY, // The API key for the Stream video/chat service
  STREAM_API_SECRET: process.env.STREAM_SECRET_KEY, // The secret key for the Stream video/chat service
  CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY, // The secret key for Clerk authentication
  CLERK_WEBHOOK_SECRET: process.env.CLERK_WEBHOOK_SECRET, // The secret used to verify webhooks sent from Clerk
}; // End of the ENV object definition

