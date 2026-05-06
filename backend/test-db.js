import mongoose from "mongoose";

const uri = "mongodb+srv://821shrutisingh_db_user:c69UmcIgn0Vkp7Do@cluster0.6vrjf4h.mongodb.net/interview_db?appName=Cluster0";

mongoose.connect(uri)
  .then(() => {
    console.log("Successfully connected to MongoDB");
    process.exit(0);
  })
  .catch(err => {
    console.error("Connection error:");
    console.error(err);
    process.exit(1);
  });
