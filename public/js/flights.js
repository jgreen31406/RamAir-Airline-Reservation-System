document.addEventListener("DOMContentLoaded", async () => {
  const params = new URLSearchParams(location.search);
  const origin = params.get("origin");
  const destination = params.get("destination");
  const date = params.get("date");
  const list = document.getElementById("results");

  document.getElementById("searchSummary").textContent =
    `${origin || "?"} to ${destination || "?"} on ${date || "?"}`;

  try {
    const flights = await api(`/api/flights?${params.toString()}`);
    if (!flights.length) {
      list.innerHTML = `<div class="card"><strong>No flights found.</strong><p class="muted">Try a different route or date.</p></div>`;
      return;
    }

    list.innerHTML = flights.map(f => {
      const available = Number(f.capacity) - Number(f.seats_taken);
      return `
        <div class="card flight-card">
          <div>
            <div class="big-code">${f.flight_number}</div>
            <div class="muted">${f.aircraft_model}</div>
          </div>
          <div>
            <strong>${f.origin_code} ${String(f.departure_time).slice(0,5)}</strong>
            &nbsp;→&nbsp;
            <strong>${f.destination_code} ${String(f.arrival_time).slice(0,5)}</strong>
            <div class="muted">${f.origin_city} to ${f.destination_city}</div>
          </div>
          <div>
            <strong>$${Number(f.fare).toFixed(2)}</strong>
            <div class="muted">${available} seats left</div>
          </div>
          <div><a class="button" href="/flight-details.html?id=${f.flight_instance_id}">View flight</a></div>
        </div>`;
    }).join("");
  } catch (error) {
    showMessage("message", error.message, "error");
  }
});
