document.addEventListener("DOMContentLoaded", async () => {
  const origin = document.getElementById("origin");
  const destination = document.getElementById("destination");
  const date = document.getElementById("date");
  const form = document.getElementById("searchForm");

  const today = new Date().toISOString().split("T")[0];
  date.min = today;

  try {
    const airports = await api("/api/airports");
    for (const a of airports) {
      const label = `${a.airport_code} - ${a.city}`;
      origin.add(new Option(label, a.airport_code));
      destination.add(new Option(label, a.airport_code));
    }
  } catch (error) {
    showMessage("message", error.message, "error");
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (origin.value === destination.value) {
      return showMessage("message", "Origin and destination must be different.", "error");
    }
    const params = new URLSearchParams({
      origin: origin.value,
      destination: destination.value,
      date: date.value
    });
    location.href = `/flights.html?${params.toString()}`;
  });
});
