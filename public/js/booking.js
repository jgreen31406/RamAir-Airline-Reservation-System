let currentFlight = null;
let currentSeats = [];
let passengerCount = 1;

function renderPassengers() {
  const container = document.getElementById("passengers");
  const availableSeats = currentSeats.filter(s => Number(s.available) === 1);
  container.innerHTML = "";

  for (let i = 0; i < passengerCount; i++) {
    const block = document.createElement("div");
    block.className = "card";
    block.innerHTML = `
      <h3>Passenger ${i + 1}</h3>
      <div class="grid grid-2">
        <div><label>First name</label><input class="p-first" maxlength="50" required></div>
        <div><label>Last name</label><input class="p-last" maxlength="50" required></div>
        <div><label>Date of birth</label><input class="p-dob" type="date" required></div>
        <div>
          <label>Seat</label>
          <select class="p-seat" required>
            <option value="">Choose a seat</option>
            ${availableSeats.map(s => `<option value="${s.seat_id}">${s.seat_number} (${s.seat_class})</option>`).join("")}
          </select>
        </div>
      </div>`;
    container.appendChild(block);
  }

  document.getElementById("totalFare").textContent =
    currentFlight ? `$${(Number(currentFlight.fare) * passengerCount).toFixed(2)}` : "$0.00";
}

document.addEventListener("DOMContentLoaded", async () => {
  const id = new URLSearchParams(location.search).get("id");
  if (!id) return showMessage("message", "No flight selected.", "error");

  try {
    const me = await api("/api/me");
    if (!me.user) {
      location.href = "/login.html";
      return;
    }

    currentFlight = await api(`/api/flights/${id}`);
    currentSeats = await api(`/api/flights/${id}/seats`);

    document.getElementById("flightSummary").innerHTML = `
      <strong>${currentFlight.flight_number}</strong> —
      ${currentFlight.origin_code} to ${currentFlight.destination_code},
      ${String(currentFlight.departure_date).slice(0,10)} at ${String(currentFlight.departure_time).slice(0,5)}
    `;

    renderPassengers();

    document.getElementById("addPassenger").addEventListener("click", () => {
      if (passengerCount >= 6) {
        return showMessage("message", "Maximum 6 passengers per booking.", "error");
      }
      passengerCount += 1;
      renderPassengers();
    });

    document.getElementById("removePassenger").addEventListener("click", () => {
      if (passengerCount > 1) {
        passengerCount -= 1;
        renderPassengers();
      }
    });

    document.getElementById("bookingForm").addEventListener("submit", async (event) => {
      event.preventDefault();

      const firsts = [...document.querySelectorAll(".p-first")];
      const lasts = [...document.querySelectorAll(".p-last")];
      const dobs = [...document.querySelectorAll(".p-dob")];
      const seats = [...document.querySelectorAll(".p-seat")];

      const seatValues = seats.map(s => s.value);
      if (new Set(seatValues).size !== seatValues.length) {
        return showMessage("message", "Each passenger must select a different seat.", "error");
      }

      const passengers = firsts.map((input, i) => ({
        firstName: input.value,
        lastName: lasts[i].value,
        dateOfBirth: dobs[i].value,
        seatId: Number(seats[i].value)
      }));

      try {
        const result = await api("/api/bookings", {
          method: "POST",
          body: JSON.stringify({
            flightInstanceId: Number(id),
            passengers,
            paymentMethod: document.getElementById("paymentMethod").value
          })
        });
        location.href = `/confirmation.html?ref=${result.bookingReference}`;
      } catch (error) {
        showMessage("message", error.message, "error");
      }
    });
  } catch (error) {
    showMessage("message", error.message, "error");
  }
});
