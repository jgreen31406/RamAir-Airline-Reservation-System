document.addEventListener("DOMContentLoaded", async () => {
  try {
    await requireAdminClient();
    const rows = await api("/api/admin/reservations");
    document.getElementById("reservationRows").innerHTML = rows.map(r => `
      <tr>
        <td>${r.booking_reference}</td>
        <td>${r.first_name} ${r.last_name}<br><span class="muted">${r.email}</span></td>
        <td>${r.flight_number}<br>${r.origin_code} → ${r.destination_code}</td>
        <td>${String(r.departure_date).slice(0,10)}</td>
        <td>${r.status}</td>
        <td>$${Number(r.total_fare).toFixed(2)}</td>
      </tr>`).join("");
  } catch (error) {
    showMessage("message", error.message, "error");
  }
});
