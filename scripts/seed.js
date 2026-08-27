/* Quick demo data seeder.
   Usage: npm run seed   (requires MONGODB_URI in .env.local)
*/
require("dotenv/config");
const mongoose = require("mongoose");

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is not set. Add it to .env.local first.");
    process.exit(1);
  }

  await mongoose.connect(uri);

  const MovieSchema = new mongoose.Schema(
    { movieName: String, genre: String },
    { timestamps: true }
  );
  const ShowSchema = new mongoose.Schema(
    {
      movie: { type: mongoose.Schema.Types.ObjectId, ref: "Movie" },
      showDate: String,
      showTime: String,
      showType: String,
      seatCapacity: Number,
      seatsBooked: { type: Number, default: 0 },
      ticketPrice: Number
    },
    { timestamps: true }
  );

  const Movie = mongoose.models.Movie || mongoose.model("Movie", MovieSchema);
  const Show = mongoose.models.Show || mongoose.model("Show", ShowSchema);

  const existing = await Movie.countDocuments();
  if (existing > 0) {
    console.log("Demo data already present, skipping seed.");
    process.exit(0);
  }

  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const m1 = await Movie.create({ movieName: "The Last Reel", genre: "Thriller" });
  const m2 = await Movie.create({ movieName: "Skyline Drift", genre: "Sci-Fi" });

  await Show.create([
    { movie: m1._id, showDate: tomorrow, showTime: "18:30", showType: "Standard", seatCapacity: 40, ticketPrice: 8 },
    { movie: m1._id, showDate: tomorrow, showTime: "21:00", showType: "Premium", seatCapacity: 30, ticketPrice: 14 },
    { movie: m2._id, showDate: tomorrow, showTime: "19:15", showType: "IMAX", seatCapacity: 25, ticketPrice: 16 }
  ]);

  console.log("Seeded demo movies and shows.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
