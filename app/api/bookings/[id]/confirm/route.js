import { connectDB } from "@/lib/mongodb";
import BookingCase from "@/models/BookingCase";
import { jsonError } from "@/lib/utils";

// POST /api/bookings/:id/confirm  { decision: "Confirmed" | "Cancelled" }
// US-004: Customer persona confirms or cancels the booking request.
// Confirmed -> proceeds to Booking Execution. Cancelled -> resolved, no further action.
export async function POST(req, { params }) {
  try {
    await connectDB();
    const { decision } = await req.json();

    if (!["Confirmed", "Cancelled"].includes(decision)) {
      return jsonError("decision must be 'Confirmed' or 'Cancelled'.");
    }

    const bookingCase = await BookingCase.findById(params.id);
    if (!bookingCase) return jsonError("Booking case not found.", 404);

    if (bookingCase.totalCost <= 0) {
      return jsonError("Booking cost must be calculated before confirmation.");
    }

    bookingCase.bookingStatus = decision;
    bookingCase.stage = "Approval";

    if (decision === "Cancelled") {
      bookingCase.status = "Resolved-Cancelled";
    }

    await bookingCase.save();

    return Response.json({ bookingCase });
  } catch (err) {
    return jsonError(err.message, 500);
  }
}
