"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

const STAGES = ["Intake", "Availability", "Approval", "Booking Execution", "Resolved"];

export default function BookingDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch(`/api/bookings/${id}`);
    const json = await res.json();
    if (res.ok) setData(json);
    else setError(json.error);
  }

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000); // keep SLA badge live
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function callAction(path, body) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/bookings/${id}${path}`, {
        method: "POST",
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Action failed.");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (error && !data) return <div className="error-banner">{error}</div>;
  if (!data) return <p className="helper-text">Loading booking case&hellip;</p>;

  const { bookingCase: c, sla } = data;
  const currentStageIndex = STAGES.indexOf(c.stage);

  return (
    <>
      <div className="hero-eyebrow">Booking Case</div>
      <div className="ticket">
        <div className="ticket-main">
          <div className="ticket-id">{c.caseId}</div>
          <div className="ticket-title">{c.movie?.movieName}</div>
          <div className="ticket-meta">
            <span>
              <b>{c.show?.showDate}</b> at <b>{c.show?.showTime}</b>
            </span>
            <span>
              Type: <b>{c.showType}</b>
            </span>
            <span>
              Tickets: <b>{c.numberOfTickets}</b>
            </span>
          </div>
        </div>
        <div className="ticket-stub">
          <span className="stub-label">Status</span>
          <span className="stub-value" style={{ fontSize: 16 }}>
            {c.status === "Open" ? c.stage : c.status.replace("Resolved-", "")}
          </span>
        </div>
      </div>

      <div className="stage-tracker">
        {STAGES.map((stage, i) => (
          <span
            key={stage}
            className={
              "stage-pill " +
              (i < currentStageIndex || c.status !== "Open" ? "done" : i === currentStageIndex ? "active" : "")
            }
          >
            {stage}
          </span>
        ))}
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="panel">
        <h2>SLA Tracking</h2>
        <SlaBadge sla={sla} priority={c.priority} />
        <table className="review-table" style={{ marginTop: 14 }}>
          <tbody>
            <tr>
              <td>Goal (1 day)</td>
              <td>{new Date(c.slaGoalAt).toLocaleString()}</td>
            </tr>
            <tr>
              <td>Deadline (2 days)</td>
              <td>{new Date(c.slaDeadlineAt).toLocaleString()}</td>
            </tr>
            <tr>
              <td>Priority</td>
              <td>{c.priority}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="panel">
        <h2>1&nbsp;&middot;&nbsp;Show Availability</h2>
        {c.seatAvailabilityStatus === "Not Checked" ? (
          <>
            <p className="helper-text">Verify that enough seats remain for this show before pricing it out.</p>
            <button onClick={() => callAction("/check-availability")} disabled={busy}>
              Check Availability
            </button>
          </>
        ) : (
          <table className="review-table">
            <tbody>
              <tr>
                <td>Seat Availability Status</td>
                <td>
                  <AvailabilityBadge status={c.seatAvailabilityStatus} />
                </td>
              </tr>
              <tr>
                <td>Available Seats</td>
                <td>{c.availableSeatsCount}</td>
              </tr>
            </tbody>
          </table>
        )}
      </div>

      {c.seatAvailabilityStatus === "Available" && (
        <div className="panel">
          <h2>2&nbsp;&middot;&nbsp;Booking Cost</h2>
          {c.totalCost > 0 ? (
            <table className="review-table">
              <tbody>
                <tr>
                  <td>Ticket Price</td>
                  <td>${c.ticketPrice.toFixed(2)}</td>
                </tr>
                <tr>
                  <td>Number of Tickets</td>
                  <td>{c.numberOfTickets}</td>
                </tr>
                <tr>
                  <td>Total Cost</td>
                  <td>${c.totalCost.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          ) : (
            <>
              <p className="helper-text">Calculate the total price for this booking.</p>
              <button onClick={() => callAction("/calculate-cost")} disabled={busy}>
                Calculate Cost
              </button>
            </>
          )}
        </div>
      )}

      {c.totalCost > 0 && c.bookingStatus === "Pending" && (
        <div className="panel">
          <h2>3&nbsp;&middot;&nbsp;Review &amp; Confirm</h2>
          <table className="review-table">
            <tbody>
              <tr>
                <td>Movie Name</td>
                <td>{c.movie?.movieName}</td>
              </tr>
              <tr>
                <td>Show Timing</td>
                <td>
                  {c.show?.showDate} &middot; {c.show?.showTime}
                </td>
              </tr>
              <tr>
                <td>Number of Tickets</td>
                <td>{c.numberOfTickets}</td>
              </tr>
              <tr>
                <td>Total Cost</td>
                <td>${c.totalCost.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
          <div className="btn-row">
            <button onClick={() => callAction("/confirm", { decision: "Confirmed" })} disabled={busy}>
              Confirm Booking
            </button>
            <button className="danger" onClick={() => callAction("/confirm", { decision: "Cancelled" })} disabled={busy}>
              Cancel Request
            </button>
          </div>
        </div>
      )}

      {c.bookingStatus === "Cancelled" && (
        <div className="panel">
          <h2>Request Cancelled</h2>
          <p className="helper-text">This booking request was cancelled and requires no further action.</p>
        </div>
      )}

      {c.bookingStatus === "Confirmed" && c.bookingConfirmationStatus !== "Confirmed" && (
        <div className="panel">
          <h2>4&nbsp;&middot;&nbsp;Process Booking</h2>
          <p className="helper-text">Allocate seats, generate the ticket, and route this case to the right queue.</p>
          <button onClick={() => callAction("/process")} disabled={busy}>
            {busy ? "Processing…" : "Process Booking"}
          </button>
        </div>
      )}

      {c.bookingConfirmationStatus === "Confirmed" && (
        <>
          <div className="panel">
            <h2>Ticket Issued</h2>
            <table className="review-table">
              <tbody>
                <tr>
                  <td>Ticket ID</td>
                  <td>{c.ticketId}</td>
                </tr>
                <tr>
                  <td>Seat Numbers</td>
                  <td>{c.seatNumbers.join(", ")}</td>
                </tr>
                <tr>
                  <td>Routed Queue</td>
                  <td>{c.queue}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="panel">
            <h2>Confirmation Sent</h2>
            <div className="section-title">Correspondence &middot; Email</div>
            <div className="email-preview">
              <div className="email-subject">{c.notification.subject}</div>
              {c.notification.body}
            </div>
          </div>
        </>
      )}
    </>
  );
}

function SlaBadge({ sla }) {
  const map = {
    "On Track": "good",
    "Approaching Deadline": "warn",
    "Deadline Missed": "bad",
    Resolved: "neutral"
  };
  return (
    <span className={`badge ${map[sla.label] || "neutral"}`}>
      <span className="badge-dot" /> {sla.label}
    </span>
  );
}

function AvailabilityBadge({ status }) {
  if (status === "Available")
    return (
      <span className="badge good">
        <span className="badge-dot" /> Available
      </span>
    );
  return (
    <span className="badge bad">
      <span className="badge-dot" /> Unavailable
    </span>
  );
}
