import express from "express"; // Import the Express framework
import { requireAuth } from "@clerk/express"; // Import Clerk middleware to protect routes that require authentication
import { // Import session controller functions to handle specific route logic
  createSession,
  getActiveSessions,
  getMyRecentSessions,
  getSessionById,
  joinSession,
  endSession,
  generateStreamToken,
} from "../controllers/session.controller.js"; // End of import block

const router = express.Router(); // Create a new Express router instance

// Get the video stream token for the user connecting
router.get("/video-token", requireAuth(), generateStreamToken); // Define a GET route to retrieve a Stream video token, protected by authentication

// Session management
router.post("/", requireAuth(), createSession); // Define a POST route to create a new session, protected by authentication
router.get("/active", requireAuth(), getActiveSessions); // Define a GET route to list all active sessions, protected by authentication
router.get("/my-recent", requireAuth(), getMyRecentSessions); // Define a GET route to list the user's recent sessions, protected by authentication
router.get("/:id", requireAuth(), getSessionById); // Define a GET route to fetch a specific session by its ID, protected by authentication
router.post("/:id/join", requireAuth(), joinSession); // Define a POST route to join an existing session, protected by authentication
router.post("/:id/end", requireAuth(), endSession); // Define a POST route to end a session, protected by authentication

export default router; // Export the router to be used in the main server file

