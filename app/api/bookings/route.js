import { connectDB } from "@/lib/mongodb";
import BookingCase from "@/models/BookingCase";
import Movie from "@/models/Movie";
import Show from "@/models/Show";
import { computeSlaDates } from "@/lib/sla";
import { generateCaseId } from "@/lib/utils";
import { jsonError } from "@/lib/utils";

// GET /api/bookings - list all cases (worklist view)
export async function GET() {
  try {
    await connectDB();
    const cases = await BookingCase.find()
      .populate("movie")
      .populate("show")
      .sort({ createdAt: -1 })
      .lean();
    return Response.json({ cases });
  } catch (err) {
    return jsonError(err.message, 500);
  }
}

// POST /api/bookings - US-001: Submit Movie Ticket Request
// Customer persona submits Movie Name, Show Date, Show Time, Number of Tickets.
// Validated for accuracy/completeness, then associated with Movie & Show data objects.
export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    const { customerName, customerEmail, movieId, showId, numberOfTickets } = body;

    // --- Validation before submission ---
    if (!customerName || !customerName.trim()) return jsonError("Customer name is required.");
    if (!customerEmail || !/^\S+@\S+\.\S+$/.test(customerEmail)) {
      return jsonError("A valid customer email is required.");
    }
    if (!movieId) return jsonError("Please select a movie.");
    if (!showId) return jsonError("Please select a show.");
    if (!numberOfTickets || Number(numberOfTickets) < 1) {
      return jsonError("Number of tickets must be at least 1.");
    }

    const movie = await Movie.findById(movieId);
    if (!movie) return jsonError("Selected movie was not found.");

    const show = await Show.findById(showId);
    if (!show) return jsonError("Selected show was not found.");

    const { slaGoalAt, slaDeadlineAt } = computeSlaDates();

    const newCase = await BookingCase.create({
      caseId: generateCaseId(),
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      movie: movie._id,
      show: show._id,
      numberOfTickets: Number(numberOfTickets),
      showType: show.showType,
      ticketPrice: show.ticketPrice,
      stage: "Intake",
      slaGoalAt,
      slaDeadlineAt
    });

    return Response.json({ bookingCase: newCase }, { status: 201 });
  } catch (err) {
    return jsonError(err.message, 500);
  }
}
