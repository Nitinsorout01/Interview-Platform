import { PlatformUser } from "../models/PlatformUser.js"; // Import the PlatformUser model for database operations

export const UserManagement = { // Export an object containing user management service methods
  /**
   * Syncs user details from Clerk webhook payload to local DB
   * @param {Object} userData - Extract from webhook (id, email_addresses, first_name, last_name, image_url)
   */
  syncUser: async (userData) => { // Define an asynchronous method to synchronize user data with the local database
    try { // Start a try-catch block for the sync operation
      const { id: clerkId, email_addresses, first_name, last_name, image_url } = userData; // Destructure relevant fields from the Clerk user data
      const primaryEmail = email_addresses?.length > 0 ? email_addresses[0].email_address : ""; // Extract the primary email address, if available

      const userPayload = { // Construct a payload object with the formatted user details
        clerkId, // The user's unique Clerk ID
        email: primaryEmail, // The user's primary email address
        firstName: first_name || "", // The user's first name, defaulting to empty string
        lastName: last_name || "", // The user's last name, defaulting to empty string
        profileImageUrl: image_url || "", // The URL for the user's profile image
      }; // End of payload construction

      // Upsert the user: Create if not exists, update if exists
      const updatedUser = await PlatformUser.findOneAndUpdate( // Find the user by clerkId and update their record, or create it if it doesn't exist
        { clerkId }, // Filter condition: matching clerkId
        { $set: userPayload }, // Update operation: set the fields from the payload
        { new: true, upsert: true } // Options: return the updated document and create if missing
      ); // End of findOneAndUpdate

      return updatedUser; // Return the synced user document
    } catch (error) { // Catch any errors during the sync process
      console.error("Failed to sync PlatformUser:", error.message); // Log the error message to the console
      throw error; // Rethrow the error to be handled by the caller
    } // End of catch block
  }, // End of syncUser method

  /**
   * Deletes a user when webhook signals clerk user deletion
   * @param {string} clerkId - The Clerk ID of the deleted user
   */
  deleteUser: async (clerkId) => { // Define an asynchronous method to delete a user from the local database
    try { // Start a try-catch block for the deletion operation
      await PlatformUser.findOneAndDelete({ clerkId }); // Find the user by clerkId and remove their record from the database
      console.log(`PlatformUser ${clerkId} deleted successfully.`); // Log a success message to the console
    } catch (error) { // Catch any errors during the deletion process
      console.error("Failed to delete PlatformUser.", error.message); // Log the error message to the console
      throw error; // Rethrow the error to be handled by the caller
    } // End of catch block
  } // End of deleteUser method
}; // End of UserManagement object definition

