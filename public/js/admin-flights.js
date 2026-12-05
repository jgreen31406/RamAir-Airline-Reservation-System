document.addEventListener("DOMContentLoaded", async () => {
  try {
    await requireAdminClient();

    const [airports, aircraft] = await Promise.all([
      api("/api/airports"),
      api("/api/admin/aircraft")
    ]);

    for (const selectId of ["originAirportId", "destinationAirportId"]) {
      const select = document.getElementById(selectId);
      airports.forEach(a => select.add(new Option(`${a.airport_code} - ${a.city}`, a.airport_id)));
    }

    const aircraftSelect = document.getElementById("aircraftId");
    aircraft.forEach(a =>
      aircraftSelect.add(new Option(`${a.model} (${a.capacity} seats)`, a.aircraft_id))
    );

    document.getElementById("flightForm").addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.target;
      try {
        await api("/api/admin/flight-instances", {
          method: "POST",
          body: JSON.stringify({
            flightNumber: form.flightNumber.value,
            originAirportId: Number(form.originAirportId.value),
            destinationAirportId: Number(form.destinationAirportId.value),
            aircraftId: Number(form.aircraftId.value),
            departureDate: form.departureDate.value,
            departureTime: form.departureTime.value,
            arrivalTime: form.arrivalTime.value,
            fare: Number(form.fare.value)
          })
        });
        form.reset();
        showMessage("message", "Flight instance created.", "success");
      } catch (error) {
        showMessage("message", error.message, "error");
      }
    });
  } catch (error) {
    showMessage("message", error.message, "error");
  }
});
