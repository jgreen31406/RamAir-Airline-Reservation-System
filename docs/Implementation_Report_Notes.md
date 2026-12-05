# Implementation Report Notes

Use these notes after you have real Alpha, Beta, and Production evidence.

## Architecture
- Node.js + Express backend
- HTML/CSS/JavaScript frontend
- MySQL using mysql2/promise
- session authentication
- customer and administrator roles

## Main Tables
users, airports, aircraft, seats, flights, flight_instances, bookings, passengers, booking_passengers, seat_assignments, payments

## Duplicate Seat Protection
The system checks seat availability before inserting the reservation. MySQL also has a unique constraint on `(flight_instance_id, seat_id)`. Booking creation is inside a transaction, so a failed step rolls back the booking.

## Cancellation
The booking stays in the database with status `Cancelled`. Seat assignment rows are removed so those seats become available. The simulated payment status changes to `Simulated Refunded`.

## Authentication and Authorization
Passwords use bcrypt. SQL uses placeholders. Booking routes require login. Administrator routes require an `admin` role.

## Classroom Limitations
- one flight instance per booking
- no connecting itineraries
- no real payment gateway
- no email confirmation service
- simple four-seat-per-row layout for newly added aircraft
- default Express memory session store, which is acceptable for classroom demonstration but not commercial production
