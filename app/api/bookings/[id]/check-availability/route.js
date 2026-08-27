import { connectDB } from "@/lib/mongodb";
import BookingCase from "@/models/BookingCase";
import Show from "@/models/Show";
import { jsonError } from "@/lib/utils";

// POST /api/bookings/:id/check-availability
// US-002: Booking Agent (or system) verifies whether the requested show has
// available seats. Booking may proceed only when seats are available.
export async function POST(req, { params }) {
  try {
    await connectDB();
    const bookingCase = await BookingCase.findById(params.id);
    if (!bookingCase) return jsonError("Booking case not found.", 404);

    const show = await Show.findById(bookingCase.show);
    if (!show) return jsonError("Associated show was not found.", 404);

    const availableSeats = show.seatCapacity - show.seatsBooked;
    const hasEnoughSeats = availableSeats >= bookingCase.numberOfTickets;

    bookingCase.availableSeatsCount = availableSeats;
    bookingCase.seatAvailabilityStatus = hasEnoughSeats ? "Available" : "Unavailable";

    if (hasEnoughSeats) {
      bookingCase.stage = "Availability";
    }

    await bookingCase.save();

    return Response.json({
      bookingCase,
      canProceed: hasEnoughSeats
    });
  } catch (err) {
    return jsonError(err.message, 500);
  }
}
