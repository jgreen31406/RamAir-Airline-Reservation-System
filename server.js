const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const helmet = require("helmet");
const path = require("path");
const crypto = require("crypto");
const pool = require("./db");
require("dotenv").config();

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || "development-secret-change-me",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: false, maxAge: 1000 * 60 * 60 * 4 }
}));

app.use(express.static(path.join(__dirname, "public")));

function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: "Login required." });
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: "Login required." });
  if (req.session.user.role !== "admin") return res.status(403).json({ error: "Administrator access required." });
  next();
}

function cleanText(value, max = 255) {
  return String(value || "").trim().slice(0, max);
}

function makeBookingReference() {
  return "RA" + crypto.randomBytes(4).toString("hex").toUpperCase();
}

// ---------- Authentication ----------
app.post("/api/register", async (req, res) => {
  try {
    const firstName = cleanText(req.body.firstName, 50);
    const lastName = cleanText(req.body.lastName, 50);
    const email = cleanText(req.body.email, 100).toLowerCase();
    const password = String(req.body.password || "");

    if (!firstName || !lastName || !email || password.length < 8) {
      return res.status(400).json({
        error: "First name, last name, email, and a password of at least 8 characters are required."
      });
    }

    const [existing] = await pool.execute("SELECT user_id FROM users WHERE email = ?", [email]);
    if (existing.length) return res.status(409).json({ error: "An account with that email already exists." });

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      "INSERT INTO users (first_name, last_name, email, password_hash, role) VALUES (?, ?, ?, ?, 'customer')",
      [firstName, lastName, email, passwordHash]
    );

    req.session.user = {
      userId: result.insertId,
      firstName,
      lastName,
      email,
      role: "customer"
    };

    res.status(201).json({ message: "Account created.", user: req.session.user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to create account." });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const email = cleanText(req.body.email, 100).toLowerCase();
    const password = String(req.body.password || "");
    const [rows] = await pool.execute(
      "SELECT user_id, first_name, last_name, email, password_hash, role FROM users WHERE email = ?",
      [email]
    );

    if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const user = rows[0];
    req.session.user = {
      userId: user.user_id,
      firstName: user.first_name,
      lastName: user.last_name,
      email: user.email,
      role: user.role
    };

    res.json({ message: "Login successful.", user: req.session.user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to login." });
  }
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => res.json({ message: "Logged out." }));
});

app.get("/api/me", (req, res) => res.json({ user: req.session.user || null }));

// ---------- Public data ----------
app.get("/api/airports", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT airport_id, airport_code, airport_name, city, state FROM airports ORDER BY city, airport_code"
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to load airports." });
  }
});

app.get("/api/flights", async (req, res) => {
  try {
    const origin = cleanText(req.query.origin, 10);
    const destination = cleanText(req.query.destination, 10);
    const date = cleanText(req.query.date, 10);

    if (!origin || !destination || !date) {
      return res.status(400).json({ error: "Origin, destination, and date are required." });
    }

    const [rows] = await pool.execute(`
      SELECT
        fi.flight_instance_id,
        f.flight_number,
        ao.airport_code AS origin_code,
        ao.city AS origin_city,
        ad.airport_code AS destination_code,
        ad.city AS destination_city,
        fi.departure_date,
        fi.departure_time,
        fi.arrival_time,
        fi.fare,
        fi.status,
        a.model AS aircraft_model,
        a.capacity,
        (
          SELECT COUNT(*)
          FROM seat_assignments sa
          WHERE sa.flight_instance_id = fi.flight_instance_id
        ) AS seats_taken
      FROM flight_instances fi
      JOIN flights f ON f.flight_id = fi.flight_id
      JOIN airports ao ON ao.airport_id = f.origin_airport_id
      JOIN airports ad ON ad.airport_id = f.destination_airport_id
      JOIN aircraft a ON a.aircraft_id = fi.aircraft_id
      WHERE ao.airport_code = ?
        AND ad.airport_code = ?
        AND fi.departure_date = ?
        AND fi.status = 'Scheduled'
      ORDER BY fi.departure_time
    `, [origin, destination, date]);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to search flights." });
  }
});

app.get("/api/flights/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.execute(`
      SELECT
        fi.flight_instance_id,
        f.flight_number,
        ao.airport_code AS origin_code,
        ao.airport_name AS origin_name,
        ao.city AS origin_city,
        ad.airport_code AS destination_code,
        ad.airport_name AS destination_name,
        ad.city AS destination_city,
        fi.departure_date,
        fi.departure_time,
        fi.arrival_time,
        fi.fare,
        fi.status,
        a.aircraft_id,
        a.model AS aircraft_model,
        a.capacity
      FROM flight_instances fi
      JOIN flights f ON f.flight_id = fi.flight_id
      JOIN airports ao ON ao.airport_id = f.origin_airport_id
      JOIN airports ad ON ad.airport_id = f.destination_airport_id
      JOIN aircraft a ON a.aircraft_id = fi.aircraft_id
      WHERE fi.flight_instance_id = ?
    `, [id]);

    if (!rows.length) return res.status(404).json({ error: "Flight not found." });
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to load flight details." });
  }
});

app.get("/api/flights/:id/seats", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.execute(`
      SELECT
        s.seat_id,
        s.seat_number,
        s.seat_class,
        CASE WHEN sa.seat_assignment_id IS NULL THEN 1 ELSE 0 END AS available
      FROM flight_instances fi
      JOIN seats s ON s.aircraft_id = fi.aircraft_id
      LEFT JOIN seat_assignments sa
        ON sa.flight_instance_id = fi.flight_instance_id
       AND sa.seat_id = s.seat_id
      WHERE fi.flight_instance_id = ?
      ORDER BY s.seat_number
    `, [id]);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to load seats." });
  }
});

// ---------- Booking ----------
app.post("/api/bookings", requireAuth, async (req, res) => {
  const flightInstanceId = Number(req.body.flightInstanceId);
  const passengers = Array.isArray(req.body.passengers) ? req.body.passengers : [];
  const paymentMethod = cleanText(req.body.paymentMethod || "Simulated Card", 30);

  if (!flightInstanceId || !passengers.length) {
    return res.status(400).json({ error: "A flight and at least one passenger are required." });
  }

  for (const p of passengers) {
    if (!cleanText(p.firstName, 50) || !cleanText(p.lastName, 50) || !p.dateOfBirth || !Number(p.seatId)) {
      return res.status(400).json({ error: "Each passenger must have a name, birth date, and seat." });
    }
  }

  const seatIds = passengers.map(p => Number(p.seatId));
  if (new Set(seatIds).size !== seatIds.length) {
    return res.status(400).json({ error: "Each passenger must select a different seat." });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [flightRows] = await conn.execute(
      "SELECT fare, status FROM flight_instances WHERE flight_instance_id = ? FOR UPDATE",
      [flightInstanceId]
    );
    if (!flightRows.length || flightRows[0].status !== "Scheduled") {
      throw new Error("Selected flight is not available.");
    }

    const placeholders = seatIds.map(() => "?").join(",");
    const [seatRows] = await conn.query(`
      SELECT s.seat_id
      FROM seats s
      JOIN flight_instances fi ON fi.aircraft_id = s.aircraft_id
      WHERE fi.flight_instance_id = ?
        AND s.seat_id IN (${placeholders})
    `, [flightInstanceId, ...seatIds]);

    if (seatRows.length !== seatIds.length) {
      throw new Error("One or more selected seats do not belong to this flight.");
    }

    const [takenRows] = await conn.query(`
      SELECT seat_id
      FROM seat_assignments
      WHERE flight_instance_id = ?
        AND seat_id IN (${placeholders})
      FOR UPDATE
    `, [flightInstanceId, ...seatIds]);

    if (takenRows.length) {
      const err = new Error("A selected seat is no longer available.");
      err.code = "SEAT_TAKEN";
      throw err;
    }

    let bookingReference = makeBookingReference();
    for (let tries = 0; tries < 4; tries++) {
      const [dup] = await conn.execute(
        "SELECT booking_id FROM bookings WHERE booking_reference = ?",
        [bookingReference]
      );
      if (!dup.length) break;
      bookingReference = makeBookingReference();
    }

    const totalFare = Number(flightRows[0].fare) * passengers.length;

    const [bookingResult] = await conn.execute(`
      INSERT INTO bookings
        (booking_reference, user_id, flight_instance_id, booking_date, total_fare, status)
      VALUES (?, ?, ?, NOW(), ?, 'Confirmed')
    `, [bookingReference, req.session.user.userId, flightInstanceId, totalFare]);

    for (const p of passengers) {
      const [passengerResult] = await conn.execute(
        "INSERT INTO passengers (first_name, last_name, date_of_birth) VALUES (?, ?, ?)",
        [cleanText(p.firstName, 50), cleanText(p.lastName, 50), p.dateOfBirth]
      );

      const [bpResult] = await conn.execute(
        "INSERT INTO booking_passengers (booking_id, passenger_id) VALUES (?, ?)",
        [bookingResult.insertId, passengerResult.insertId]
      );

      await conn.execute(`
        INSERT INTO seat_assignments
          (booking_passenger_id, flight_instance_id, seat_id)
        VALUES (?, ?, ?)
      `, [bpResult.insertId, flightInstanceId, Number(p.seatId)]);
    }

    await conn.execute(`
      INSERT INTO payments
        (booking_id, amount, payment_method, payment_status, payment_date)
      VALUES (?, ?, ?, 'Simulated Paid', NOW())
    `, [bookingResult.insertId, totalFare, paymentMethod]);

    await conn.commit();
    res.status(201).json({ message: "Reservation confirmed.", bookingReference, totalFare });
  } catch (error) {
    await conn.rollback();
    console.error(error);
    if (error.code === "ER_DUP_ENTRY" || error.code === "SEAT_TAKEN") {
      return res.status(409).json({ error: "A selected seat is no longer available." });
    }
    res.status(400).json({ error: error.message || "Unable to complete reservation." });
  } finally {
    conn.release();
  }
});

app.get("/api/bookings/my", requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT
        b.booking_reference,
        b.booking_date,
        b.total_fare,
        b.status,
        f.flight_number,
        fi.departure_date,
        fi.departure_time,
        ao.airport_code AS origin_code,
        ad.airport_code AS destination_code
      FROM bookings b
      JOIN flight_instances fi ON fi.flight_instance_id = b.flight_instance_id
      JOIN flights f ON f.flight_id = fi.flight_id
      JOIN airports ao ON ao.airport_id = f.origin_airport_id
      JOIN airports ad ON ad.airport_id = f.destination_airport_id
      WHERE b.user_id = ?
      ORDER BY b.booking_date DESC
    `, [req.session.user.userId]);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to load bookings." });
  }
});

app.get("/api/bookings/:reference", requireAuth, async (req, res) => {
  try {
    const reference = cleanText(req.params.reference, 20).toUpperCase();
    const params = [reference];
    let ownerClause = "AND b.user_id = ?";

    if (req.session.user.role === "admin") {
      ownerClause = "";
    } else {
      params.push(req.session.user.userId);
    }

    const [bookings] = await pool.execute(`
      SELECT
        b.booking_id,
        b.booking_reference,
        b.booking_date,
        b.total_fare,
        b.status,
        f.flight_number,
        fi.flight_instance_id,
        fi.departure_date,
        fi.departure_time,
        fi.arrival_time,
        ao.airport_code AS origin_code,
        ao.city AS origin_city,
        ad.airport_code AS destination_code,
        ad.city AS destination_city
      FROM bookings b
      JOIN flight_instances fi ON fi.flight_instance_id = b.flight_instance_id
      JOIN flights f ON f.flight_id = fi.flight_id
      JOIN airports ao ON ao.airport_id = f.origin_airport_id
      JOIN airports ad ON ad.airport_id = f.destination_airport_id
      WHERE b.booking_reference = ?
      ${ownerClause}
    `, params);

    if (!bookings.length) return res.status(404).json({ error: "Booking not found." });
    const booking = bookings[0];

    const [passengers] = await pool.execute(`
      SELECT
        p.first_name,
        p.last_name,
        p.date_of_birth,
        s.seat_number,
        s.seat_class
      FROM booking_passengers bp
      JOIN passengers p ON p.passenger_id = bp.passenger_id
      LEFT JOIN seat_assignments sa ON sa.booking_passenger_id = bp.booking_passenger_id
      LEFT JOIN seats s ON s.seat_id = sa.seat_id
      WHERE bp.booking_id = ?
      ORDER BY bp.booking_passenger_id
    `, [booking.booking_id]);

    res.json({ ...booking, passengers });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to retrieve booking." });
  }
});

app.post("/api/bookings/:reference/cancel", requireAuth, async (req, res) => {
  const reference = cleanText(req.params.reference, 20).toUpperCase();
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const params = [reference];
    let ownerClause = "AND user_id = ?";
    if (req.session.user.role === "admin") {
      ownerClause = "";
    } else {
      params.push(req.session.user.userId);
    }

    const [rows] = await conn.execute(`
      SELECT booking_id, status
      FROM bookings
      WHERE booking_reference = ? ${ownerClause}
      FOR UPDATE
    `, params);

    if (!rows.length) {
      await conn.rollback();
      return res.status(404).json({ error: "Booking not found." });
    }

    if (rows[0].status === "Cancelled") {
      await conn.rollback();
      return res.status(400).json({ error: "Booking is already cancelled." });
    }

    const bookingId = rows[0].booking_id;

    await conn.execute(`
      DELETE sa
      FROM seat_assignments sa
      JOIN booking_passengers bp ON bp.booking_passenger_id = sa.booking_passenger_id
      WHERE bp.booking_id = ?
    `, [bookingId]);

    await conn.execute("UPDATE bookings SET status = 'Cancelled' WHERE booking_id = ?", [bookingId]);
    await conn.execute(
      "UPDATE payments SET payment_status = 'Simulated Refunded' WHERE booking_id = ?",
      [bookingId]
    );

    await conn.commit();
    res.json({ message: "Booking cancelled and seats released." });
  } catch (error) {
    await conn.rollback();
    console.error(error);
    res.status(500).json({ error: "Unable to cancel booking." });
  } finally {
    conn.release();
  }
});

// ---------- Administrator ----------
app.get("/api/admin/summary", requireAdmin, async (_req, res) => {
  try {
    const [[users]] = await pool.query("SELECT COUNT(*) AS count FROM users WHERE role='customer'");
    const [[flights]] = await pool.query("SELECT COUNT(*) AS count FROM flight_instances");
    const [[bookings]] = await pool.query("SELECT COUNT(*) AS count FROM bookings");
    const [[confirmed]] = await pool.query("SELECT COUNT(*) AS count FROM bookings WHERE status='Confirmed'");

    res.json({
      customers: users.count,
      flightInstances: flights.count,
      bookings: bookings.count,
      confirmedBookings: confirmed.count
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to load admin summary." });
  }
});

app.get("/api/admin/reservations", requireAdmin, async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        b.booking_reference,
        b.status,
        b.total_fare,
        b.booking_date,
        u.first_name,
        u.last_name,
        u.email,
        f.flight_number,
        fi.departure_date,
        ao.airport_code AS origin_code,
        ad.airport_code AS destination_code
      FROM bookings b
      JOIN users u ON u.user_id = b.user_id
      JOIN flight_instances fi ON fi.flight_instance_id = b.flight_instance_id
      JOIN flights f ON f.flight_id = fi.flight_id
      JOIN airports ao ON ao.airport_id = f.origin_airport_id
      JOIN airports ad ON ad.airport_id = f.destination_airport_id
      ORDER BY b.booking_date DESC
    `);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to load reservations." });
  }
});

app.get("/api/admin/aircraft", requireAdmin, async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM aircraft ORDER BY aircraft_id");
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: "Unable to load aircraft." });
  }
});

app.post("/api/admin/airports", requireAdmin, async (req, res) => {
  try {
    const code = cleanText(req.body.airportCode, 10).toUpperCase();
    const name = cleanText(req.body.airportName, 100);
    const city = cleanText(req.body.city, 60);
    const state = cleanText(req.body.state, 60);

    if (!code || !name || !city) {
      return res.status(400).json({ error: "Code, name, and city are required." });
    }

    const [result] = await pool.execute(
      "INSERT INTO airports (airport_code, airport_name, city, state) VALUES (?, ?, ?, ?)",
      [code, name, city, state || null]
    );

    res.status(201).json({ message: "Airport created.", airportId: result.insertId });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Airport code already exists." });
    }
    res.status(500).json({ error: "Unable to create airport." });
  }
});

app.post("/api/admin/aircraft", requireAdmin, async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const model = cleanText(req.body.model, 100);
    const capacity = Number(req.body.capacity);

    if (!model || !Number.isInteger(capacity) || capacity < 1 || capacity > 500) {
      return res.status(400).json({ error: "Valid model and capacity are required." });
    }

    await conn.beginTransaction();

    const [result] = await conn.execute(
      "INSERT INTO aircraft (model, capacity) VALUES (?, ?)",
      [model, capacity]
    );

    const aircraftId = result.insertId;
    const values = [];
    for (let i = 1; i <= capacity; i++) {
      const row = Math.ceil(i / 4);
      const letter = ["A", "B", "C", "D"][(i - 1) % 4];
      values.push([aircraftId, `${row}${letter}`, "Economy"]);
    }

    await conn.query(
      "INSERT INTO seats (aircraft_id, seat_number, seat_class) VALUES ?",
      [values]
    );

    await conn.commit();
    res.status(201).json({ message: "Aircraft and seats created.", aircraftId });
  } catch (error) {
    await conn.rollback();
    console.error(error);
    res.status(500).json({ error: "Unable to create aircraft." });
  } finally {
    conn.release();
  }
});

app.post("/api/admin/flight-instances", requireAdmin, async (req, res) => {
  const {
    flightNumber, originAirportId, destinationAirportId, aircraftId,
    departureDate, departureTime, arrivalTime, fare
  } = req.body;

  if (
    !cleanText(flightNumber, 20) ||
    !Number(originAirportId) ||
    !Number(destinationAirportId) ||
    !Number(aircraftId) ||
    !departureDate || !departureTime || !arrivalTime || Number(fare) <= 0
  ) {
    return res.status(400).json({ error: "All flight fields are required." });
  }

  if (Number(originAirportId) === Number(destinationAirportId)) {
    return res.status(400).json({ error: "Origin and destination must be different." });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const number = cleanText(flightNumber, 20).toUpperCase();
    let flightId;
    const [existing] = await conn.execute(
      "SELECT flight_id FROM flights WHERE flight_number = ?",
      [number]
    );

    if (existing.length) {
      flightId = existing[0].flight_id;
      await conn.execute(
        "UPDATE flights SET origin_airport_id = ?, destination_airport_id = ? WHERE flight_id = ?",
        [Number(originAirportId), Number(destinationAirportId), flightId]
      );
    } else {
      const [flightResult] = await conn.execute(`
        INSERT INTO flights (flight_number, origin_airport_id, destination_airport_id)
        VALUES (?, ?, ?)
      `, [number, Number(originAirportId), Number(destinationAirportId)]);
      flightId = flightResult.insertId;
    }

    const [result] = await conn.execute(`
      INSERT INTO flight_instances
        (flight_id, aircraft_id, departure_date, departure_time, arrival_time, fare, status)
      VALUES (?, ?, ?, ?, ?, ?, 'Scheduled')
    `, [flightId, Number(aircraftId), departureDate, departureTime, arrivalTime, Number(fare)]);

    await conn.commit();
    res.status(201).json({ message: "Flight instance created.", flightInstanceId: result.insertId });
  } catch (error) {
    await conn.rollback();
    console.error(error);
    res.status(500).json({ error: "Unable to create flight." });
  } finally {
    conn.release();
  }
});

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (_error) {
    res.status(500).json({ status: "error", database: "not connected" });
  }
});

app.use((req, res) => {
  if (req.path.startsWith("/api/")) return res.status(404).json({ error: "API route not found." });
  res.status(404).sendFile(path.join(__dirname, "public", "404.html"));
});

app.listen(PORT, () => {
  console.log(`RamAir is running at http://localhost:${PORT}`);
});
