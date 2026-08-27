import mongoose from "mongoose";

const ShowSchema = new mongoose.Schema(
  {
    movie: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true },
    showDate: { type: String, required: true }, // YYYY-MM-DD
    showTime: { type: String, required: true }, // HH:mm
    showType: {
      type: String,
      enum: ["Standard", "Premium", "IMAX", "3D"],
      default: "Standard"
    },
    seatCapacity: { type: Number, required: true, min: 1 },
    seatsBooked: { type: Number, default: 0, min: 0 },
    ticketPrice: { type: Number, required: true, min: 0 }
  },
  { timestamps: true }
);

ShowSchema.virtual("availableSeats").get(function () {
  return this.seatCapacity - this.seatsBooked;
});

export default mongoose.models.Show || mongoose.model("Show", ShowSchema);
