import { connectDB } from "@/lib/mongodb";
import BookingCase from "@/models/BookingCase";
import { jsonError } from "@/lib/utils";

// POST /api/bookings/:id/calculate-cost
// US-003: Total Cost = Ticket Price x Number of Tickets.
// Requires availability to already have been confirmed (enforces stage order).
export async function POST(req, { params }) {
  try {
    await connectDB();
    const bookingCase = await BookingCase.findById(params.id);
    if (!bookingCase) return jsonError("Booking case not found.", 404);

    if (bookingCase.seatAvailabilityStatus !== "Available") {
      return jsonError("Cost cannot be calculated until seat availability is confirmed.");
    }

    bookingCase.totalCost = Number((bookingCase.ticketPrice * bookingCase.numberOfTickets).toFixed(2));
    await bookingCase.save();

    return Response.json({ bookingCase });
  } catch (err) {
    return jsonError(err.message, 500);
  }
}
