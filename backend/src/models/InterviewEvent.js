import mongoose from "mongoose"; // Import the Mongoose library to define database schemas

const interviewEventSchema = new mongoose.Schema( // Define a new Mongoose schema for interview events/sessions
  {
    // The problem being solved in this session
    problem: { // The name or ID of the coding problem for this session
      type: String, // Data type is a string
      required: true, // This field is mandatory
    },
    difficulty: { // The difficulty level of the problem
      type: String, // Data type is a string
      required: true, // This field is mandatory
    },
    // The user who created the session (clerkId)
    host: { // The Clerk ID of the user who initiated the interview
      type: String, // Data type is a string
      required: true, // This field is mandatory
      index: true, // Create an index on this field for faster queries
    },
    // The user who joined the session (clerkId)
    participant: { // The Clerk ID of the user who joined the interview
      type: String, // Data type is a string
      index: true, // Create an index on this field for faster queries
      default: null, // Defaults to null if no participant has joined yet
    },
    // Stream video call ID generated for this session
    streamCallId: { // The unique identifier for the Stream video call associated with this session
      type: String, // Data type is a string
      required: true, // This field is mandatory
      unique: true, // Each call ID must be unique in the database
    },
    status: { // The current state of the interview session
      type: String, // Data type is a string
      enum: ["active", "completed"], // Restrict values to "active" or "completed"
      default: "active", // Defaults to "active" when created
    },
  },
  { timestamps: true } // Automatically add 'createdAt' and 'updatedAt' fields
); // End of schema definition

export const InterviewEvent = mongoose.model("InterviewEvent", interviewEventSchema); // Create and export the model based on the schema

