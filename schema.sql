CREATE DATABASE IF NOT EXISTS ramair;
USE ramair;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS seat_assignments;
DROP TABLE IF EXISTS booking_passengers;
DROP TABLE IF EXISTS passengers;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS flight_instances;
DROP TABLE IF EXISTS flights;
DROP TABLE IF EXISTS seats;
DROP TABLE IF EXISTS aircraft;
DROP TABLE IF EXISTS airports;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_email (email)
);

CREATE TABLE airports (
  airport_id INT AUTO_INCREMENT PRIMARY KEY,
  airport_code VARCHAR(10) NOT NULL UNIQUE,
  airport_name VARCHAR(100) NOT NULL,
  city VARCHAR(60) NOT NULL,
  state VARCHAR(60) NULL
);

CREATE TABLE aircraft (
  aircraft_id INT AUTO_INCREMENT PRIMARY KEY,
  model VARCHAR(100) NOT NULL,
  capacity INT NOT NULL,
  CHECK (capacity > 0)
);

CREATE TABLE seats (
  seat_id INT AUTO_INCREMENT PRIMARY KEY,
  aircraft_id INT NOT NULL,
  seat_number VARCHAR(10) NOT NULL,
  seat_class VARCHAR(30) NOT NULL DEFAULT 'Economy',
  CONSTRAINT uq_aircraft_seat UNIQUE (aircraft_id, seat_number),
  CONSTRAINT fk_seat_aircraft
    FOREIGN KEY (aircraft_id) REFERENCES aircraft(aircraft_id)
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE flights (
  flight_id INT AUTO_INCREMENT PRIMARY KEY,
  flight_number VARCHAR(20) NOT NULL UNIQUE,
  origin_airport_id INT NOT NULL,
  destination_airport_id INT NOT NULL,
  INDEX idx_flight_origin (origin_airport_id),
  INDEX idx_flight_destination (destination_airport_id),
  CONSTRAINT fk_flight_origin
    FOREIGN KEY (origin_airport_id) REFERENCES airports(airport_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_flight_destination
    FOREIGN KEY (destination_airport_id) REFERENCES airports(airport_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CHECK (origin_airport_id <> destination_airport_id)
);

CREATE TABLE flight_instances (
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
  CONSTRAINT fk_fi_flight
    FOREIGN KEY (flight_id) REFERENCES flights(flight_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_fi_aircraft
    FOREIGN KEY (aircraft_id) REFERENCES aircraft(aircraft_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CHECK (fare >= 0)
);

CREATE TABLE bookings (
  booking_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_reference VARCHAR(20) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  flight_instance_id INT NOT NULL,
  booking_date DATETIME NOT NULL,
  total_fare DECIMAL(10,2) NOT NULL,
  status ENUM('Confirmed','Cancelled') NOT NULL DEFAULT 'Confirmed',
  INDEX idx_booking_user (user_id),
  INDEX idx_booking_fi (flight_instance_id),
  CONSTRAINT fk_booking_user
    FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_booking_fi
    FOREIGN KEY (flight_instance_id) REFERENCES flight_instances(flight_instance_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE passengers (
  passenger_id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  date_of_birth DATE NOT NULL
);

CREATE TABLE booking_passengers (
  booking_passenger_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  passenger_id INT NOT NULL,
  CONSTRAINT uq_booking_passenger UNIQUE (booking_id, passenger_id),
  CONSTRAINT fk_bp_booking
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_bp_passenger
    FOREIGN KEY (passenger_id) REFERENCES passengers(passenger_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE seat_assignments (
  seat_assignment_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_passenger_id INT NOT NULL,
  flight_instance_id INT NOT NULL,
  seat_id INT NOT NULL,
  CONSTRAINT uq_flight_instance_seat UNIQUE (flight_instance_id, seat_id),
  CONSTRAINT uq_booking_passenger_seat UNIQUE (booking_passenger_id),
  CONSTRAINT fk_sa_bp
    FOREIGN KEY (booking_passenger_id) REFERENCES booking_passengers(booking_passenger_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_sa_fi
    FOREIGN KEY (flight_instance_id) REFERENCES flight_instances(flight_instance_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_sa_seat
    FOREIGN KEY (seat_id) REFERENCES seats(seat_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE payments (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_method VARCHAR(30) NOT NULL,
  payment_status VARCHAR(30) NOT NULL,
  payment_date DATETIME NOT NULL,
  INDEX idx_payment_booking (booking_id),
  CONSTRAINT fk_payment_booking
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
    ON DELETE CASCADE ON UPDATE CASCADE
);
