import { StreamClient } from "@stream-io/node-sdk"; // Import the StreamClient from the Stream Node.js SDK
import { ENV } from "../lib/env.js"; // Import environment variables from the local env helper

// Initialize the Stream Client internally
let streamClientInstance = null; // Declare a variable to hold the singleton instance of the Stream client

const getStreamClient = () => { // Define a helper function to retrieve the Stream client instance
  if (!streamClientInstance) { // If the instance doesn't exist yet
    if (!ENV.STREAM_API_KEY || !ENV.STREAM_API_SECRET) { // Check if the required API keys are present in environment variables
      throw new Error("Stream API keys are missing. Check environment variables."); // Throw an error if keys are missing
    }
    streamClientInstance = new StreamClient( // Create a new instance of the Stream client
      ENV.STREAM_API_KEY, // Use the API key from environment variables
      ENV.STREAM_API_SECRET // Use the API secret from environment variables
    ); // End of StreamClient instantiation
  } // End of singleton check
  return streamClientInstance; // Return the active Stream client instance
}; // End of getStreamClient function

export const VideoChatService = { // Export an object containing video chat related service methods
  /**
   * Generates a token for a given user to connect to Stream Video and Chat
   * @param {string} userId - The unique identifier of the user (clerkId)
   * @returns {string} The JWT token
   */
  generateUserToken: (userId) => { // Define a method to generate an authentication token for a specific user
    try { // Start a try-catch block for token generation
      const client = getStreamClient(); // Get the Stream client instance
      // Tokens are typically valid for a certain duration. Defaulting to 1 hour here for standard interviews.
      const validityInSeconds = 60 * 60; // Set token validity period to 3600 seconds (1 hour)
      const exp = Math.round(new Date().getTime() / 1000) + validityInSeconds; // Calculate the expiration timestamp (not directly used here but good for reference)
      return client.generateUserToken({ user_id: userId, validity_in_seconds: validityInSeconds }); // Generate and return the JWT token for the user
    } catch (error) { // Catch any errors during token generation
      console.error("Error generating Stream user token:", error.message); // Log the error message to the console
      throw error; // Rethrow the error to be handled by the caller
    } // End of catch block
  }, // End of generateUserToken method

  /**
   * Helper to verify if Stream is configured properly
   */
  isConfigured: () => { // Define a helper method to check if the Stream service is configured
    return Boolean(ENV.STREAM_API_KEY && ENV.STREAM_API_SECRET); // Return true if both API key and secret are present
  } // End of isConfigured method
}; // End of VideoChatService object

