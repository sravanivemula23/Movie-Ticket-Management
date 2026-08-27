// US-008: Notify Booking Confirmation
// Builds the correspondence (email) content sent when a case resolves as Confirmed.

export function buildConfirmationEmail({
  caseId,
  customerName,
  movieName,
  showDateTime,
  numberOfTickets,
  seatNumbers,
  totalCost
}) {
  const subject = `Movie Ticket Booking Confirmed - ${caseId}`;

  const body = [
    `Dear ${customerName},`,
    "",
    "Your movie ticket booking has been successfully confirmed.",
    "",
    "Booking details:",
    `- Case ID: ${caseId}`,
    `- Movie Name: ${movieName}`,
    `- Show Date & Time: ${showDateTime}`,
    `- Number of Tickets: ${numberOfTickets}`,
    `- Seat Numbers: ${seatNumbers.join(", ")}`,
    `- Total Cost: $${totalCost.toFixed(2)}`,
    "",
    "Please arrive at the theatre before show time and present your booking details at entry.",
    "",
    "Thank you for choosing CineWave Entertainment. Enjoy your movie!",
    "",
    "Regards,",
    "CineWave Entertainment - Booking Support Team"
  ].join("\n");

  return { subject, body };
}
