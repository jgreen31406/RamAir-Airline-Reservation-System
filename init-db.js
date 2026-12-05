const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const config = {
  host: process.env.DB_HOST || process.env.MYSQLHOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || process.env.MYSQLPORT || 3306),
  user: process.env.DB_USER || process.env.MYSQLUSER || "root",
  password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || "",
  database: process.env.DB_NAME || process.env.MYSQLDATABASE || "ramair",
  multipleStatements: true,
  allowPublicKeyRetrieval: true
};

async function init() {
  // Railway already provisions the database named by MYSQLDATABASE.
  // Connect directly to that existing database and create only the project tables.
  const conn = await mysql.createConnection(config);

  await conn.query(`
    CREATE TABLE IF NOT EXISTS users (
      user_id INT AUTO_INCREMENT PRIMARY KEY,
      first_name VARCHAR(50) NOT NULL,
      last_name VARCHAR(50) NOT NULL,
      email VARCHAR(100) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_users_email (email)
    );

    CREATE TABLE IF NOT EXISTS airports (
      airport_id INT AUTO_INCREMENT PRIMARY KEY,
      airport_code VARCHAR(10) NOT NULL UNIQUE,
      airport_name VARCHAR(100) NOT NULL,
      city VARCHAR(60) NOT NULL,
      state VARCHAR(60) NULL
    );

    CREATE TABLE IF NOT EXISTS aircraft (
      aircraft_id INT AUTO_INCREMENT PRIMARY KEY,
      model VARCHAR(100) NOT NULL,
      capacity INT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS seats (
      seat_id INT AUTO_INCREMENT PRIMARY KEY,
      aircraft_id INT NOT NULL,
      seat_number VARCHAR(10) NOT NULL,
      seat_class VARCHAR(30) NOT NULL DEFAULT 'Economy',
      UNIQUE KEY uq_aircraft_seat (aircraft_id, seat_number),
      CONSTRAINT fk_seat_aircraft FOREIGN KEY (aircraft_id)
        REFERENCES aircraft(aircraft_id) ON DELETE CASCADE ON UPDATE CASCADE
    );

    CREATE TABLE IF NOT EXISTS flights (
      flight_id INT AUTO_INCREMENT PRIMARY KEY,
      flight_number VARCHAR(20) NOT NULL UNIQUE,
      origin_airport_id INT NOT NULL,
      destination_airport_id INT NOT NULL,
      INDEX idx_flight_origin (origin_airport_id),
      INDEX idx_flight_destination (destination_airport_id),
      CONSTRAINT fk_flight_origin FOREIGN KEY (origin_airport_id)
        REFERENCES airports(airport_id) ON DELETE RESTRICT ON UPDATE CASCADE,
      CONSTRAINT fk_flight_destination FOREIGN KEY (destination_airport_id)
        REFERENCES airports(airport_id) ON DELETE RESTRICT ON UPDATE CASCADE
    );

    CREATE TABLE IF NOT EXISTS flight_instances (
      flight_instance_id INT AUTO_INCREMENT PRIMARY KEY,
      flight_id INT NOT NULL,
      aircraft_id INT NOT NULL,
      departure_date DATE NOT NULL,
      departure_time TIME NOT NULL,
      arrival_time TIME NOT NULL,
      fare DECIMAL(10,2) NOT NULL,
      status ENUM('Scheduled','Cancelled','Completed') NOT NULL DEFAULT 'Scheduled',
      INDEX idx_fi_date (departure_date),
      INDEX idx_fi_flight (flight_id),
      INDEX idx_fi_aircraft (aircraft_id),
      CONSTRAINT fk_fi_flight FOREIGN KEY (flight_id)
        REFERENCES flights(flight_id) ON DELETE RESTRICT ON UPDATE CASCADE,
      CONSTRAINT fk_fi_aircraft FOREIGN KEY (aircraft_id)
        REFERENCES aircraft(aircraft_id) ON DELETE RESTRICT ON UPDATE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bookings (
      booking_id INT AUTO_INCREMENT PRIMARY KEY,
      booking_reference VARCHAR(20) NOT NULL UNIQUE,
      user_id INT NOT NULL,
      flight_instance_id INT NOT NULL,
      booking_date DATETIME NOT NULL,
      total_fare DECIMAL(10,2) NOT NULL,
      status ENUM('Confirmed','Cancelled') NOT NULL DEFAULT 'Confirmed',
      INDEX idx_booking_user (user_id),
      INDEX idx_booking_fi (flight_instance_id),
      CONSTRAINT fk_booking_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE RESTRICT ON UPDATE CASCADE,
      CONSTRAINT fk_booking_fi FOREIGN KEY (flight_instance_id)
        REFERENCES flight_instances(flight_instance_id) ON DELETE RESTRICT ON UPDATE CASCADE
    );

    CREATE TABLE IF NOT EXISTS passengers (
      passenger_id INT AUTO_INCREMENT PRIMARY KEY,
      first_name VARCHAR(50) NOT NULL,
      last_name VARCHAR(50) NOT NULL,
      date_of_birth DATE NOT NULL
    );

    CREATE TABLE IF NOT EXISTS booking_passengers (
      booking_passenger_id INT AUTO_INCREMENT PRIMARY KEY,
      booking_id INT NOT NULL,
      passenger_id INT NOT NULL,
      UNIQUE KEY uq_booking_passenger (booking_id, passenger_id),
      CONSTRAINT fk_bp_booking FOREIGN KEY (booking_id)
        REFERENCES bookings(booking_id) ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_bp_passenger FOREIGN KEY (passenger_id)
        REFERENCES passengers(passenger_id) ON DELETE RESTRICT ON UPDATE CASCADE
    );

    CREATE TABLE IF NOT EXISTS seat_assignments (
      seat_assignment_id INT AUTO_INCREMENT PRIMARY KEY,
      booking_passenger_id INT NOT NULL,
      flight_instance_id INT NOT NULL,
      seat_id INT NOT NULL,
      UNIQUE KEY uq_flight_instance_seat (flight_instance_id, seat_id),
      UNIQUE KEY uq_booking_passenger_seat (booking_passenger_id),
      CONSTRAINT fk_sa_bp FOREIGN KEY (booking_passenger_id)
        REFERENCES booking_passengers(booking_passenger_id) ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_sa_fi FOREIGN KEY (flight_instance_id)
        REFERENCES flight_instances(flight_instance_id) ON DELETE RESTRICT ON UPDATE CASCADE,
      CONSTRAINT fk_sa_seat FOREIGN KEY (seat_id)
        REFERENCES seats(seat_id) ON DELETE RESTRICT ON UPDATE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payments (
      payment_id INT AUTO_INCREMENT PRIMARY KEY,
      booking_id INT NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      payment_method VARCHAR(30) NOT NULL,
      payment_status VARCHAR(30) NOT NULL,
      payment_date DATETIME NOT NULL,
      INDEX idx_payment_booking (booking_id),
      CONSTRAINT fk_payment_booking FOREIGN KEY (booking_id)
        REFERENCES bookings(booking_id) ON DELETE CASCADE ON UPDATE CASCADE
    );
  `);

  const [[airportCount]] = await conn.query("SELECT COUNT(*) AS count FROM airports");
  if (airportCount.count === 0) {
    await conn.query(`
      INSERT INTO airports (airport_code, airport_name, city, state) VALUES
      ('ATL','Hartsfield-Jackson Atlanta International Airport','Atlanta','Georgia'),
      ('ABY','Southwest Georgia Regional Airport','Albany','Georgia'),
      ('MCO','Orlando International Airport','Orlando','Florida'),
      ('CLT','Charlotte Douglas International Airport','Charlotte','North Carolina'),
      ('DFW','Dallas Fort Worth International Airport','Dallas','Texas')
    `);
  }

  const [[aircraftCount]] = await conn.query("SELECT COUNT(*) AS count FROM aircraft");
  if (aircraftCount.count === 0) {
    await conn.query(`
      INSERT INTO aircraft (model, capacity) VALUES
      ('Embraer E175',12),
      ('Boeing 737-800',16)
    `);

    await conn.query(`
      INSERT INTO seats (aircraft_id, seat_number, seat_class) VALUES
      (1,'1A','Economy'),(1,'1B','Economy'),(1,'1C','Economy'),(1,'1D','Economy'),
      (1,'2A','Economy'),(1,'2B','Economy'),(1,'2C','Economy'),(1,'2D','Economy'),
      (1,'3A','Economy'),(1,'3B','Economy'),(1,'3C','Economy'),(1,'3D','Economy'),
      (2,'1A','Economy'),(2,'1B','Economy'),(2,'1C','Economy'),(2,'1D','Economy'),
      (2,'2A','Economy'),(2,'2B','Economy'),(2,'2C','Economy'),(2,'2D','Economy'),
      (2,'3A','Economy'),(2,'3B','Economy'),(2,'3C','Economy'),(2,'3D','Economy'),
      (2,'4A','Economy'),(2,'4B','Economy'),(2,'4C','Economy'),(2,'4D','Economy')
    `);
  }

  const [[flightCount]] = await conn.query("SELECT COUNT(*) AS count FROM flights");
  if (flightCount.count === 0) {
    await conn.query(`
      INSERT INTO flights (flight_number, origin_airport_id, destination_airport_id) VALUES
      ('RA101',2,1),('RA202',1,3),('RA303',1,4),('RA404',1,5)
    `);

    await conn.query(`
      INSERT INTO flight_instances
      (flight_id, aircraft_id, departure_date, departure_time, arrival_time, fare, status) VALUES
      (1,1,'2026-12-05','08:30:00','09:20:00',79.00,'Scheduled'),
      (1,1,'2026-12-06','08:30:00','09:20:00',79.00,'Scheduled'),
      (2,2,'2026-12-05','12:00:00','13:30:00',129.00,'Scheduled'),
      (2,2,'2026-12-06','12:00:00','13:30:00',129.00,'Scheduled'),
      (3,2,'2026-12-06','15:00:00','16:15:00',109.00,'Scheduled'),
      (4,2,'2026-12-06','18:00:00','20:15:00',149.00,'Scheduled')
    `);
  }

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@ramair.test").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin123!";
  const adminHash = await bcrypt.hash(adminPassword, 10);

  await conn.execute(
    `INSERT INTO users (first_name, last_name, email, password_hash, role)
     VALUES ('Demo', 'Admin', ?, ?, 'admin')
     ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash), role='admin'`,
    [adminEmail, adminHash]
  );

  console.log(`Demo admin ready: ${adminEmail}`);
  await conn.end();
  console.log("Database initialized.");
}

init().catch(err => {
  console.error("Database initialization failed:", err);
  process.exit(1);
});
