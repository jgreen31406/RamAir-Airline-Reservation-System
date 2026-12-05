document.addEventListener("DOMContentLoaded", async () => {
  const id = new URLSearchParams(location.search).get("id");
  if (!id) return showMessage("message", "No flight selected.", "error");

  try {
    const flight = await api(`/api/flights/${id}`);
    const seats = await api(`/api/flights/${id}/seats`);
    const available = seats.filter(s => Number(s.available) === 1).length;

    document.getElementById("details").innerHTML = `
      <h2>${flight.flight_number}: ${flight.origin_code} → ${flight.destination_code}</h2>
      <p><strong>${flight.origin_city}</strong> (${flight.origin_code}) to
      <strong>${flight.destination_city}</strong> (${flight.destination_code})</p>
      <div class="grid grid-4">
        <div><strong>Date</strong><br>${String(flight.departure_date).slice(0,10)}</div>
        <div><strong>Departure</strong><br>${String(flight.departure_time).slice(0,5)}</div>
        <div><strong>Arrival</strong><br>${String(flight.arrival_time).slice(0,5)}</div>
        <div><strong>Fare</strong><br>$${Number(flight.fare).toFixed(2)} per passenger</div>
      </div>
      <p class="muted">${flight.aircraft_model} • ${available} seats currently available</p>
      <div class="actions">
        <a class="button gold" href="/booking.html?id=${flight.flight_instance_id}">Book this flight</a>
      </div>`;

    document.getElementById("seatPreview").innerHTML = seats.map(s =>
      `<div class="seat ${Number(s.available) ? "" : "unavailable"}">${s.seat_number}</div>`
    ).join("");
  } catch (error) {
    showMessage("message", error.message, "error");
  }
});
