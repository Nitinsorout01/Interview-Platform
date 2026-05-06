import { UserManagement } from "../services/userManagement.js"; // Import the UserManagement service to handle user synchronization logic

// Webhook payload from Clerk
export const clerkWebhookHandler = async (req, res) => { // Define and export an asynchronous function to handle Clerk webhooks
  try { // Start a try-catch block to handle errors during webhook processing
    // Note: In an actual production scenario, you should verify the webhook signature here using `svix` or Clerk helpers.
    const { data, type } = req.body; // Destructure the 'data' and 'type' fields from the incoming request body

    if (!data || !type) { // Check if either 'data' or 'type' is missing from the payload
      return res.status(400).json({ success: false, message: "Invalid payload" }); // Return a 400 Bad Request response if the payload is invalid
    } // End of the invalid payload check

    if (type === "user.created" || type === "user.updated") { // Check if the event type is user creation or update
      await UserManagement.syncUser(data); // Call the syncUser method to save or update the user in the local database
      return res.status(200).json({ success: true, message: "User synced successfully." }); // Return a 200 OK response on successful sync
    } // End of the user creation/update check

    if (type === "user.deleted") { // Check if the event type is user deletion
      await UserManagement.deleteUser(data.id); // Call the deleteUser method to remove the user from the local database
      return res.status(200).json({ success: true, message: "User deleted successfully." }); // Return a 200 OK response on successful deletion
    } // End of the user deletion check

    // Default fallback
    return res.status(200).json({ success: true, message: "Webhook received but not processed." }); // Return a 200 OK response for unhandled event types
  } catch (error) { // Catch any errors that occur during processing
    console.error("Webhook processing error:", error.message); // Log the error message to the console
    res.status(500).json({ success: false, message: "Internal server error." }); // Send a 500 Internal Server Error response to Clerk
  } // End of the catch block
}; // End of the clerkWebhookHandler function definition

