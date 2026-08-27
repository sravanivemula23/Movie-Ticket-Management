import mongoose from "mongoose";

const STAGES = ["Intake", "Availability", "Approval", "Booking Execution", "Resolved"];

const BookingCaseSchema = new mongoose.Schema(
  {
    // --- US-001: Submit Movie Ticket Request ---
    caseId: { type: String, required: true, unique: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, trim: true },
    movie: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true },
    show: { type: mongoose.Schema.Types.ObjectId, ref: "Show", required: true },
    numberOfTickets: { type: Number, required: true, min: 1 },

    stage: { type: String, enum: STAGES, default: "Intake" },

    // --- US-002: Check Show Availability ---
    seatAvailabilityStatus: {
      type: String,
      enum: ["Not Checked", "Available", "Unavailable"],
      default: "Not Checked"
    },
    availableSeatsCount: { type: Number, default: null },

    // --- US-003: Calculate Booking Cost ---
    ticketPrice: { type: Number, default: 0 },
    totalCost: { type: Number, default: 0 },

    // --- US-004: Confirm Booking Request ---
    bookingStatus: {
      type: String,
      enum: ["Pending", "Confirmed", "Cancelled"],
      default: "Pending"
    },

    // --- US-007: Process Ticket Booking ---
    bookingConfirmationStatus: {
      type: String,
      enum: ["Not Started", "Processing", "Confirmed", "Failed"],
      default: "Not Started"
    },
    seatNumbers: [{ type: String }],
    ticketId: { type: String, default: null },

    // --- US-010: Route Booking Request by Show Type ---
    showType: { type: String, default: "Standard" },
    queue: {
      type: String,
      enum: ["PremiumShowQueue", "StandardShowQueue", null],
      default: null
    },

    // --- US-009: Booking SLA ---
    slaGoalAt: { type: Date, required: true },
    slaDeadlineAt: { type: Date, required: true },
    priority: { type: String, enum: ["Normal", "High", "Urgent"], default: "Normal" },

    // --- US-008: Notify Booking Confirmation ---
    notification: {
      sent: { type: Boolean, default: false },
      sentAt: { type: Date, default: null },
      subject: { type: String, default: null },
      body: { type: String, default: null }
    },

    status: { type: String, enum: ["Open", "Resolved-Confirmed", "Resolved-Cancelled"], default: "Open" }
  },
  { timestamps: true }
);

export const STAGE_LIST = STAGES;

export default mongoose.models.BookingCase || mongoose.model("BookingCase", BookingCaseSchema);
