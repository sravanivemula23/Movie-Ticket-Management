import { connectDB } from "@/lib/mongodb";
import BookingCase from "@/models/BookingCase";
import Show from "@/models/Show";
import { resolveQueue } from "@/lib/decisionTable";
import { buildConfirmationEmail } from "@/lib/correspondence";
import { generateSeatNumbers, generateTicketId, jsonError } from "@/lib/utils";

// POST /api/bookings/:id/process
// US-007: Allocate seats, generate Ticket ID, finalize booking status.
// US-010: Route the case to PremiumShowQueue / StandardShowQueue by Show Type.
// US-008: Trigger the confirmation correspondence once the case resolves.
export async function POST(req, { params }) {
  try {
    await connectDB();
    const bookingCase = await BookingCase.findById(params.id).populate("movie").populate("show");
    if (!bookingCase) return jsonError("Booking case not found.", 404);

    if (bookingCase.bookingStatus !== "Confirmed") {
      return jsonError("Only a customer-confirmed booking can be processed.");
    }
    if (bookingCase.bookingConfirmationStatus === "Confirmed") {
      return jsonError("This booking has already been processed.");
    }

    bookingCase.stage = "Booking Execution";
    bookingCase.bookingConfirmationStatus = "Processing";

    // --- US-010: Route by Show Type (Decision Table) ---
    const queue = resolveQueue(bookingCase.showType);
    bookingCase.queue = queue;

    // --- US-007: Allocate seats & finalize ---
    const show = await Show.findById(bookingCase.show._id);
    const availableSeats = show.seatCapacity - show.seatsBooked;

    if (availableSeats < bookingCase.numberOfTickets) {
      bookingCase.bookingConfirmationStatus = "Failed";
      await bookingCase.save();
      return jsonError("Seats are no longer available. Booking could not be completed.", 409);
    }

    const seatNumbers = generateSeatNumbers(bookingCase.numberOfTickets, show.seatsBooked);
    show.seatsBooked += bookingCase.numberOfTickets;
    await show.save();

    bookingCase.seatNumbers = seatNumbers;
    bookingCase.ticketId = generateTicketId(bookingCase.caseId);
    bookingCase.bookingConfirmationStatus = "Confirmed";
    bookingCase.stage = "Resolved";
    bookingCase.status = "Resolved-Confirmed";

    // --- US-008: Notify Booking Confirmation (Correspondence) ---
    const { subject, body } = buildConfirmationEmail({
      caseId: bookingCase.caseId,
      customerName: bookingCase.customerName,
      movieName: bookingCase.movie.movieName,
      showDateTime: `${bookingCase.show.showDate} ${bookingCase.show.showTime}`,
      numberOfTickets: bookingCase.numberOfTickets,
      seatNumbers,
      totalCost: bookingCase.totalCost
    });

    bookingCase.notification = {
      sent: true,
      sentAt: new Date(),
      subject,
      body
    };

    await bookingCase.save();

    return Response.json({ bookingCase });
  } catch (err) {
    return jsonError(err.message, 500);
  }
}
