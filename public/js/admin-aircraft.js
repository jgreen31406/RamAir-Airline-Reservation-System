async function loadAircraft() {
  const rows = await api("/api/admin/aircraft");
  document.getElementById("aircraftRows").innerHTML = rows.map(a => `
    <tr><td>${a.aircraft_id}</td><td>${a.model}</td><td>${a.capacity}</td></tr>
  `).join("");
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    await requireAdminClient();
    await loadAircraft();

    document.getElementById("aircraftForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        await api("/api/admin/aircraft", {
          method: "POST",
          body: JSON.stringify({
            model: event.target.model.value,
            capacity: Number(event.target.capacity.value)
          })
        });
        event.target.reset();
        showMessage("message", "Aircraft and seat records added.", "success");
        await loadAircraft();
      } catch (error) {
        showMessage("message", error.message, "error");
      }
    });
  } catch (error) {
    showMessage("message", error.message, "error");
  }
});
