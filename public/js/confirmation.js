document.addEventListener("DOMContentLoaded", async () => {
  const ref = new URLSearchParams(location.search).get("ref");
  if (!ref) return showMessage("message", "No booking reference provided.", "error");

  try {
    const b = await api(`/api/bookings/${encodeURIComponent(ref)}`);
    document.getElementById("confirmation").innerHTML = `
      <div class="notice success">
        <strong>Reservation confirmed.</strong> Your booking reference is ${b.booking_reference}.
      </div>
      <div class="card">
        <h2>${b.origin_code} → ${b.destination_code}</h2>
        <p>${b.flight_number} • ${String(b.departure_date).slice(0,10)} •
        ${String(b.departure_time).slice(0,5)}–${String(b.arrival_time).slice(0,5)}</p>
        <p><strong>Status:</strong> ${b.status}</p>
        <p><strong>Total fare:</strong> $${Number(b.total_fare).toFixed(2)}</p>
        <h3>Passengers</h3>
        <ul>
          ${b.passengers.map(p =>
            `<li>${p.first_name} ${p.last_name} — Seat ${p.seat_number || "released"}</li>`
          ).join("")}
        </ul>
      </div>`;
  } catch (error) {
    showMessage("message", error.message, "error");
  }
});
