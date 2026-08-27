import mongoose from "mongoose";

const MovieSchema = new mongoose.Schema(
  {
    movieName: { type: String, required: true, trim: true },
    genre: { type: String, trim: true, default: "General" }
  },
  { timestamps: true }
);

// Reuse the compiled model across hot reloads / serverless invocations
export default mongoose.models.Movie || mongoose.model("Movie", MovieSchema);
