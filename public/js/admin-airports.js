async function loadAirportsAdmin() {
  const airports = await api("/api/airports");
  document.getElementById("airportRows").innerHTML = airports.map(a => `
    <tr><td>${a.airport_code}</td><td>${a.airport_name}</td><td>${a.city}</td><td>${a.state || ""}</td></tr>
  `).join("");
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    await requireAdminClient();
    await loadAirportsAdmin();

    document.getElementById("airportForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      try {
        await api("/api/admin/airports", {
          method: "POST",
          body: JSON.stringify({
            airportCode: event.target.airportCode.value,
            airportName: event.target.airportName.value,
            city: event.target.city.value,
            state: event.target.state.value
          })
        });
        event.target.reset();
        showMessage("message", "Airport added.", "success");
        await loadAirportsAdmin();
      } catch (error) {
        showMessage("message", error.message, "error");
      }
    });
  } catch (error) {
    showMessage("message", error.message, "error");
  }
});
