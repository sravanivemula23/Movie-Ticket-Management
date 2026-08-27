import { connectDB } from "@/lib/mongodb";
import Movie from "@/models/Movie";
import { jsonError } from "@/lib/utils";

export async function GET() {
  try {
    await connectDB();
    const movies = await Movie.find().sort({ movieName: 1 }).lean();
    return Response.json({ movies });
  } catch (err) {
    return jsonError(err.message, 500);
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.movieName) return jsonError("movieName is required");

    const movie = await Movie.create({
      movieName: body.movieName,
      genre: body.genre || "General"
    });

    return Response.json({ movie }, { status: 201 });
  } catch (err) {
    return jsonError(err.message, 500);
  }
}
