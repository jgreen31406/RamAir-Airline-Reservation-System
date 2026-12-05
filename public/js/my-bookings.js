async function loadBookings() {
  try {
    const me = await api("/api/me");
    if (!me.user) return location.href = "/login.html";

    const bookings = await api("/api/bookings/my");
    const container = document.getElementById("bookings");

    if (!bookings.length) {
      container.innerHTML = `<div class="card">You do not have any reservations yet.</div>`;
      return;
    }

    container.innerHTML = bookings.map(b => `
      <div class="card">
        <div class="grid grid-3">
          <div><strong>${b.booking_reference}</strong><br><span class="muted">${b.status}</span></div>
          <div>${b.origin_code} → ${b.destination_code}<br>
          <span class="muted">${b.flight_number}, ${String(b.departure_date).slice(0,10)}</span></div>
          <div><strong>$${Number(b.total_fare).toFixed(2)}</strong></div>
        </div>
        <div class="actions">
          <a class="button" href="/confirmation.html?ref=${b.booking_reference}">View</a>
          ${b.status === "Confirmed"
            ? `<button class="danger" data-ref="${b.booking_reference}">Cancel</button>`
            : ""}
        </div>
      </div>`).join("");

    document.querySelectorAll("button[data-ref]").forEach(btn => {
      btn.addEventListener("click", async () => {
        if (!confirm(`Cancel booking ${btn.dataset.ref}?`)) return;
        try {
          await api(`/api/bookings/${btn.dataset.ref}/cancel`, { method: "POST" });
          await loadBookings();
        } catch (error) {
          showMessage("message", error.message, "error");
        }
      });
    });
  } catch (error) {
    showMessage("message", error.message, "error");
  }
}

document.addEventListener("DOMContentLoaded", loadBookings);
