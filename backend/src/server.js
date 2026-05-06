import express from "express"; // * Import the Express framework for building the web server
import cors from "cors"; // * Import the CORS middleware to handle Cross-Origin Resource Sharing
import path from "path"; // * Import the path module to handle file paths
import { fileURLToPath } from "url"; // * Import the fileURLToPath function from the url module

import { ENV } from "./lib/env.js"; // * Import environment variables from the local env helper
import { connectDB } from "./lib/db.js"; // * Import the database connection utility function

import { clerkMiddleware } from "@clerk/express"; // * Import Clerk middleware for authentication handling

import authRoutes from "./routes/auth.routes.js"; // * Import authentication-related API routes
import sessionRoutes from "./routes/session.routes.js"; // * Import session-related API routes

const app = express(); // * Create an instance of the Express application

app.use(cors({ origin: ENV.CLIENT_URL, credentials: true })); // * Configure CORS to allow requests from the client URL and include credentials

// * Enable Clerk Middleware globally so req.auth gets populated when token is provided
app.use(clerkMiddleware()); // * Use Clerk middleware to identify and authenticate users globally

// * Use express.json globally except for webhooks that might need raw body parsing
app.use(express.json()); // * Add middleware to parse incoming JSON request bodies

app.get("/health", (req, res) => { // * Define a health check endpoint to verify the server is running
  res.status(200).json({ msg: "api is up and running" }); // * Respond with a 200 status and a success message
});

// * Setup Mount Points for customized newly developed functionality
app.use("/api/auth", authRoutes); // * Mount authentication routes at the /api/auth path
app.use("/api/sessions", sessionRoutes); // * Mount session routes at the /api/sessions path

const __filename = fileURLToPath(import.meta.url); // * Get the current file name
const __dirname = path.dirname(__filename); // * Get the current directory name

if (ENV.NODE_ENV === "production") { // * Check if the application is running in production mode
  app.use(express.static(path.join(__dirname, "../../frontend/dist"))); // * Serve static files from the frontend build directory

  app.get(/.*/, (req, res) => { // * Catch-all route to serve the React application
    res.sendFile(path.resolve(__dirname, "../../frontend", "dist", "index.html")); // * Send the index.html file for any non-API routes
  });
}

// * Global Error Handler for professional architecture abstraction
app.use((err, req, res, next) => { // * Define a global error-handling middleware
  console.error("Unhandled Global Error:", err.stack); // * Log the error stack trace to the console for debugging
  res.status(500).json({ success: false, message: "Internal server error" }); // * Send a generic 500 error response to the client
});

const startServer = async () => { // * Define an asynchronous function to initialize the server
  try { // * Start a try-catch block to handle initialization errors
    await connectDB(); // * Wait for the database connection to be established
    app.listen(ENV.PORT, () => console.log("Server is running on port:", ENV.PORT)); // * Start listening for requests on the specified port
  } catch (error) { // * Catch any errors that occur during startup
    console.error("?? Error starting the server", error); // * Log the startup error to the console
  }
};

startServer(); // * Invoke the startServer function to kick off the application


