import { connectDB } from "@/lib/mongodb";
import Show from "@/models/Show";
import Movie from "@/models/Movie";
import { jsonError } from "@/lib/utils";

export async function GET() {
  try {
    await connectDB();
    const shows = await Show.find().populate("movie").sort({ showDate: 1, showTime: 1 }).lean();
    const withAvailability = shows.map((s) => ({
      ...s,
      availableSeats: s.seatCapacity - s.seatsBooked
    }));
    return Response.json({ shows: withAvailability });
  } catch (err) {
    return jsonError(err.message, 500);
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    const required = ["movie", "showDate", "showTime", "seatCapacity", "ticketPrice"];
    for (const field of required) {
      if (body[field] === undefined || body[field] === "") return jsonError(`${field} is required`);
    }

    const movieExists = await Movie.findById(body.movie);
    if (!movieExists) return jsonError("Referenced movie does not exist");

    const show = await Show.create({
      movie: body.movie,
      showDate: body.showDate,
      showTime: body.showTime,
      showType: body.showType || "Standard",
      seatCapacity: Number(body.seatCapacity),
      ticketPrice: Number(body.ticketPrice)
    });

    return Response.json({ show }, { status: 201 });
  } catch (err) {
    return jsonError(err.message, 500);
  }
}
