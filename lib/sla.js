// US-009: Define Booking SLA
// Goal: 1 day from case creation. Deadline: 2 days from case creation.
// When the goal passes without resolution -> flag "Approaching Deadline".
// When the deadline passes without resolution -> auto-raise priority.

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function computeSlaDates(createdAt = new Date()) {
  const created = new Date(createdAt);
  return {
    slaGoalAt: new Date(created.getTime() + ONE_DAY_MS),
    slaDeadlineAt: new Date(created.getTime() + 2 * ONE_DAY_MS)
  };
}

// Returns a live SLA status for display, and the priority the case should have.
export function evaluateSla(bookingCase) {
  const now = new Date();
  const isResolved = bookingCase.status !== "Open";

  if (isResolved) {
    return { label: "Resolved", priority: bookingCase.priority || "Normal" };
  }

  if (now > new Date(bookingCase.slaDeadlineAt)) {
    return { label: "Deadline Missed", priority: "Urgent" };
  }
  if (now > new Date(bookingCase.slaGoalAt)) {
    return { label: "Approaching Deadline", priority: "High" };
  }
  return { label: "On Track", priority: "Normal" };
}
