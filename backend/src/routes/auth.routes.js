import express from "express"; // Import the Express framework
import { clerkWebhookHandler } from "../controllers/auth.controller.js"; // Import the webhook handler controller function

const router = express.Router(); // Create a new Express router instance

// The endpoint that Clerk will call when a user uses the signup/login flow
router.post("/clerk-webhook", clerkWebhookHandler); // Define a POST route at /clerk-webhook to receive and process Clerk auth events

export default router; // Export the router for use in the main application

