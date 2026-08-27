export function generateCaseId() {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const ts = Date.now().toString().slice(-6);
  return `MTR-${ts}${rand}`;
}

export function generateTicketId(caseId) {
  return `TCK-${caseId.replace("MTR-", "")}`;
}

export function generateSeatNumbers(count, alreadyBooked = 0) {
  const rows = "ABCDEFGHIJ";
  const seats = [];
  for (let i = 0; i < count; i++) {
    const seatIndex = alreadyBooked + i;
    const row = rows[Math.floor(seatIndex / 10) % rows.length];
    const num = (seatIndex % 10) + 1;
    seats.push(`${row}${num}`);
  }
  return seats;
}

export function jsonError(message, status = 400) {
  return Response.json({ error: message }, { status });
}
