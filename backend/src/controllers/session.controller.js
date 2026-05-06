import { InterviewEvent } from "../models/InterviewEvent.js"; // Import the InterviewEvent model for session database operations
import { VideoChatService } from "../services/videoChatService.js"; // Import the VideoChatService for stream-related functionality
import { PlatformUser } from "../models/PlatformUser.js"; // Import the PlatformUser model to access user profiles
import { createClerkClient } from "@clerk/express"; // Import the Clerk client creator for server-side auth operations
import { ENV } from "../lib/env.js"; // Import environment variables from the local env helper

const clerkClient = createClerkClient({ secretKey: ENV.CLERK_SECRET_KEY }); // Initialize the Clerk client with the secret key

// Helper to enrich session with user data from PlatformUser
const enrichSession = async (session) => { // Define an asynchronous helper function to add user details to a session object
  let host = await PlatformUser.findOne({ clerkId: session.host }); // Look up the session host in the local database
  
  // Lazy sync host if missing
  if (!host && session.host) { // If the host is not in the local DB but a host ID exists
    try { // Start a try-catch block for the lazy sync operation
      const clerkUser = await clerkClient.users.getUser(session.host); // Fetch the user's data from Clerk
      if (clerkUser) { // If the user exists in Clerk
        host = await PlatformUser.findOneAndUpdate( // Update or create the host record in the local database
          { clerkId: session.host }, // Filter by Clerk ID
          { // Set the user's profile information
            $set: {
              clerkId: session.host,
              email: clerkUser.emailAddresses[0]?.emailAddress || "",
              firstName: clerkUser.firstName || "",
              lastName: clerkUser.lastName || "",
              profileImageUrl: clerkUser.imageUrl || "",
            },
          },
          { upsert: true, new: true } // Create if not exists and return the new document
        ); // End of findOneAndUpdate
      } // End of if clerkUser
    } catch (e) { // Catch any errors during the lazy sync
      console.error("Lazy sync host failed:", e.message); // Log the error message
    } // End of catch block
  } // End of host lazy sync check

  let participant = session.participant // Initialize participant variable
    ? await PlatformUser.findOne({ clerkId: session.participant }) // Look up the participant if they exist
    : null; // Otherwise set to null

  // Lazy sync participant if missing
  if (!participant && session.participant) { // If the participant is not in the local DB but an ID exists
    try { // Start a try-catch block for participant lazy sync
      const clerkUser = await clerkClient.users.getUser(session.participant); // Fetch participant data from Clerk
      if (clerkUser) { // If the participant exists in Clerk
        participant = await PlatformUser.findOneAndUpdate( // Update or create the participant record locally
          { clerkId: session.participant }, // Filter by Clerk ID
          { // Set the participant's profile information
            $set: {
              clerkId: session.participant,
              email: clerkUser.emailAddresses[0]?.emailAddress || "",
              firstName: clerkUser.firstName || "",
              lastName: clerkUser.lastName || "",
              profileImageUrl: clerkUser.imageUrl || "",
            },
          },
          { upsert: true, new: true } // Create if not exists and return the new document
        ); // End of findOneAndUpdate
      } // End of if clerkUser
    } catch (e) { // Catch any errors during participant lazy sync
      console.error("Lazy sync participant failed:", e.message); // Log the error message
    } // End of catch block
  } // End of participant lazy sync check

  return { // Return a new enriched session object
    ...session.toObject(), // Spread the original session properties
    callId: session.streamCallId, // Alias streamCallId to callId for the frontend
    host: host // Add formatted host information
      ? {
          clerkId: host.clerkId,
          name: `${host.firstName} ${host.lastName}`.trim() || "User",
          image: host.profileImageUrl,
        }
      : { clerkId: session.host, name: "Host", image: "" }, // Fallback if host record is missing
    participant: participant // Add formatted participant information
      ? {
          clerkId: participant.clerkId,
          name: `${participant.firstName} ${participant.lastName}`.trim() || "User",
          image: participant.profileImageUrl,
        }
      : session.participant ? { clerkId: session.participant, name: "Participant", image: "" } : null, // Fallback or null if no participant
  }; // End of return object
}; // End of enrichSession function

export const createSession = async (req, res) => { // Define and export function to create a new session
  try { // Start a try-catch block
    const { problem, difficulty } = req.body; // Destructure session details from the request body
    const hostId = req.auth?.userId; // Get the host's user ID from the Clerk auth object

    if (!hostId) return res.status(401).json({ success: false, message: "Unauthorized" }); // Return 401 if user is not authenticated
    if (!problem || !difficulty) { // Check for required fields
      return res.status(400).json({ success: false, message: "Problem and difficulty are required" }); // Return 400 if missing
    }

    const streamCallId = `${hostId}-${Date.now()}`; // Generate a unique call ID using host ID and timestamp

    const newSession = await InterviewEvent.create({ // Create a new interview event record in the database
      problem,
      difficulty,
      host: hostId,
      streamCallId,
      status: "active",
    }); // End of creation

    res.status(201).json({ success: true, session: newSession }); // Return 201 Created with the new session data
  } catch (error) { // Catch any creation errors
    console.error("Create session error:", error); // Log the error
    res.status(500).json({ success: false, message: "Error creating session" }); // Return 500 Internal Server Error
  }
}; // End of createSession function

export const getActiveSessions = async (req, res) => { // Define and export function to fetch all active sessions
  try { // Start a try-catch block
    const sessions = await InterviewEvent.find({ status: "active" }).sort({ createdAt: -1 }); // Find active sessions and sort by newest first
    const enrichedSessions = await Promise.all(sessions.map(enrichSession)); // Enrich each session with user data in parallel

    res.status(200).json({ success: true, sessions: enrichedSessions }); // Return 200 OK with the enriched sessions list
  } catch (error) { // Catch any fetching errors
    res.status(500).json({ success: false, message: "Error fetching active sessions" }); // Return 500 Internal Server Error
  }
}; // End of getActiveSessions function

export const getMyRecentSessions = async (req, res) => { // Define and export function to fetch a user's recent completed sessions
  try { // Start a try-catch block
    const userId = req.auth?.userId; // Get the current user's ID
    if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" }); // Return 401 if unauthenticated

    const sessions = await InterviewEvent.find({ // Find completed sessions where the user was either host or participant
      status: "completed",
      $or: [{ host: userId }, { participant: userId }],
    }).sort({ updatedAt: -1 }); // Sort by most recently updated

    const enrichedSessions = await Promise.all(sessions.map(enrichSession)); // Enrich each session with user data

    res.status(200).json({ success: true, sessions: enrichedSessions }); // Return 200 OK with the list of recent sessions
  } catch (error) { // Catch any errors
    res.status(500).json({ success: false, message: "Error fetching recent sessions" }); // Return 500 Internal Server Error
  }
}; // End of getMyRecentSessions function

export const getSessionById = async (req, res) => { // Define and export function to fetch a single session by its ID
  try { // Start a try-catch block
    const { id } = req.params; // Get the session ID from the URL parameters
    const session = await InterviewEvent.findById(id); // Look up the session in the database

    if (!session) return res.status(404).json({ success: false, message: "Session not found" }); // Return 404 if not found

    const enrichedSession = await enrichSession(session); // Enrich the session data
    res.status(200).json({ success: true, session: enrichedSession }); // Return 200 OK with the enriched session
  } catch (error) { // Catch any errors
    res.status(500).json({ success: false, message: "Error fetching session" }); // Return 500 Internal Server Error
  }
}; // End of getSessionById function

export const joinSession = async (req, res) => { // Define and export function to allow a user to join a session
  try { // Start a try-catch block
    const { id } = req.params; // Get the session ID from parameters
    const userId = req.auth?.userId; // Get the joining user's ID

    const session = await InterviewEvent.findById(id); // Find the session in the database
    if (!session) return res.status(404).json({ success: false, message: "Session not found" }); // Return 404 if not found

    if (session.host === userId) { // Check if the joining user is already the host
      return res.status(200).json({ success: true, message: "Host joining own session" }); // Allow host to join without modification
    }

    if (session.participant && session.participant !== userId) { // Check if someone else has already joined
      return res.status(400).json({ success: false, message: "Session is already full" }); // Return 400 if session is full
    }

    session.participant = userId; // Set the current user as the participant
    await session.save(); // Save the updated session record

    res.status(200).json({ success: true, message: "Joined session successfully" }); // Return 200 OK on success
  } catch (error) { // Catch any joining errors
    res.status(500).json({ success: false, message: "Error joining session" }); // Return 500 Internal Server Error
  }
}; // End of joinSession function

export const endSession = async (req, res) => { // Define and export function to end a session
  try { // Start a try-catch block
    const { id } = req.params; // Get the session ID from parameters
    const userId = req.auth?.userId; // Get the current user's ID

    const session = await InterviewEvent.findById(id); // Find the session in the database
    if (!session) return res.status(404).json({ success: false, message: "Session not found" }); // Return 404 if not found

    if (session.host !== userId) { // Ensure only the host can end the session
      return res.status(403).json({ success: false, message: "Only host can end session" }); // Return 403 Forbidden if not the host
    }

    session.status = "completed"; // Update the session status to completed
    await session.save(); // Save the change to the database

    res.status(200).json({ success: true, message: "Session ended" }); // Return 200 OK on success
  } catch (error) { // Catch any errors
    res.status(500).json({ success: false, message: "Error ending session" }); // Return 500 Internal Server Error
  }
}; // End of endSession function

export const generateStreamToken = async (req, res) => { // Define and export function to generate a Stream access token for a user
  try { // Start a try-catch block
    const userId = req.auth?.userId; // Get the current user's ID
    if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" }); // Return 401 if unauthenticated

    if (!VideoChatService.isConfigured()) { // Check if the VideoChatService (Stream) is correctly set up
      return res.status(500).json({ success: false, message: "Stream Video Chat is not configured properly." }); // Return 500 if not configured
    }

    let user = await PlatformUser.findOne({ clerkId: userId }); // Find the user in the local database

    // Lazy sync user if missing
    if (!user) { // If user profile is not found locally
      try { // Attempt lazy sync with Clerk
        const clerkUser = await clerkClient.users.getUser(userId); // Fetch user data from Clerk
        if (clerkUser) { // If user exists in Clerk
          user = await PlatformUser.findOneAndUpdate( // Create local user record
            { clerkId: userId },
            {
              $set: {
                clerkId: userId,
                email: clerkUser.emailAddresses[0]?.emailAddress || "",
                firstName: clerkUser.firstName || "",
                lastName: clerkUser.lastName || "",
                profileImageUrl: clerkUser.imageUrl || "",
              },
            },
            { upsert: true, new: true } // Create if missing and return new doc
          ); // End of findOneAndUpdate
        } // End of if clerkUser
      } catch (e) { // Catch lazy sync errors
        console.error("Lazy sync user failed in token generation:", e.message); // Log error
      } // End of catch block
    } // End of lazy sync check

    if (!user) return res.status(404).json({ success: false, message: "User profile not found." }); // Return 404 if user profile still missing

    const token = VideoChatService.generateUserToken(userId); // Generate the Stream token using the VideoChatService
    res.status(200).json({ // Return 200 OK with token and user details
      success: true,
      token,
      userId: user.clerkId,
      userName: `${user.firstName} ${user.lastName}`.trim() || "User",
      userImage: user.profileImageUrl,
    });
  } catch (error) { // Catch token generation errors
    console.error("Token generation error:", error); // Log the error
    res.status(500).json({ success: false, message: "Could not generate video access token." }); // Return 500 Internal Server Error
  }
}; // End of generateStreamToken function

