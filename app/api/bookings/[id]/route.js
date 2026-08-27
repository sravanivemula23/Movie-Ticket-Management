import { connectDB } from "@/lib/mongodb";
import BookingCase from "@/models/BookingCase";
import { evaluateSla } from "@/lib/sla";
import { jsonError } from "@/lib/utils";

export async function GET(req, { params }) {
  try {
    await connectDB();
    const bookingCase = await BookingCase.findById(params.id).populate("movie").populate("show").lean();
    if (!bookingCase) return jsonError("Booking case not found.", 404);

    const sla = evaluateSla(bookingCase);

    // If deadline/goal has been crossed and case is still open, persist the raised priority (US-009)
    if (bookingCase.status === "Open" && sla.priority !== bookingCase.priority) {
      await BookingCase.findByIdAndUpdate(params.id, { priority: sla.priority });
      bookingCase.priority = sla.priority;
    }

    return Response.json({ bookingCase, sla });
  } catch (err) {
    return jsonError(err.message, 500);
  }
}
