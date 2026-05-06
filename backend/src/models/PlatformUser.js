import mongoose from "mongoose"; // Import the Mongoose library to define database schemas

const platformUserSchema = new mongoose.Schema( // Define a new Mongoose schema for the platform users
  {
    clerkId: { // The unique identifier provided by Clerk authentication
      type: String, // Data type is a string
      required: true, // This field is mandatory
      unique: true, // Each clerkId must be unique in the database
      index: true, // Create an index on this field for faster lookups
    },
    email: { // The user's email address
      type: String, // Data type is a string
      required: true, // This field is mandatory
      unique: true, // Each email must be unique in the database
    },
    firstName: { // The user's first name
      type: String, // Data type is a string
      default: "", // Defaults to an empty string if not provided
    },
    lastName: { // The user's last name
      type: String, // Data type is a string
      default: "", // Defaults to an empty string if not provided
    },
    profileImageUrl: { // URL to the user's profile image
      type: String, // Data type is a string
      default: "", // Defaults to an empty string if not provided
    },
    // We can add roles later if there is a distinction between Interviewer and Candidate
    role: { // The user's role within the platform
      type: String, // Data type is a string
      enum: ["USER", "ADMIN"], // Restrict values to either "USER" or "ADMIN"
      default: "USER", // Defaults to "USER"
    },
  },
  { timestamps: true } // Automatically add 'createdAt' and 'updatedAt' fields to the document
); // End of schema definition

export const PlatformUser = mongoose.model("PlatformUser", platformUserSchema); // Create and export the Mongoose model based on the schema

