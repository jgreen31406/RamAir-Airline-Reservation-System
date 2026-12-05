document.addEventListener("DOMContentLoaded", async () => {
  try {
    await requireAdminClient();
    const summaryEl = document.getElementById("summary");
    if (summaryEl) {
      const s = await api("/api/admin/summary");
      summaryEl.innerHTML = `
        <div class="card stat"><strong>${s.customers}</strong>Customers</div>
        <div class="card stat"><strong>${s.flightInstances}</strong>Flight Instances</div>
        <div class="card stat"><strong>${s.bookings}</strong>Total Bookings</div>
        <div class="card stat"><strong>${s.confirmedBookings}</strong>Confirmed</div>`;
    }
  } catch (error) {
    showMessage("message", error.message, "error");
  }
});
