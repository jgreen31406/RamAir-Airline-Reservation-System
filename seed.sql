USE ramair;

INSERT INTO airports (airport_code, airport_name, city, state) VALUES
('ATL','Hartsfield-Jackson Atlanta International Airport','Atlanta','Georgia'),
('ABY','Southwest Georgia Regional Airport','Albany','Georgia'),
('MCO','Orlando International Airport','Orlando','Florida'),
('CLT','Charlotte Douglas International Airport','Charlotte','North Carolina'),
('DFW','Dallas Fort Worth International Airport','Dallas','Texas');

INSERT INTO aircraft (model, capacity) VALUES
('Embraer E175',12),
('Boeing 737-800',16);

INSERT INTO seats (aircraft_id, seat_number, seat_class) VALUES
(1,'1A','Economy'),(1,'1B','Economy'),(1,'1C','Economy'),(1,'1D','Economy'),
(1,'2A','Economy'),(1,'2B','Economy'),(1,'2C','Economy'),(1,'2D','Economy'),
(1,'3A','Economy'),(1,'3B','Economy'),(1,'3C','Economy'),(1,'3D','Economy'),
(2,'1A','Economy'),(2,'1B','Economy'),(2,'1C','Economy'),(2,'1D','Economy'),
(2,'2A','Economy'),(2,'2B','Economy'),(2,'2C','Economy'),(2,'2D','Economy'),
(2,'3A','Economy'),(2,'3B','Economy'),(2,'3C','Economy'),(2,'3D','Economy'),
(2,'4A','Economy'),(2,'4B','Economy'),(2,'4C','Economy'),(2,'4D','Economy');

INSERT INTO flights (flight_number, origin_airport_id, destination_airport_id) VALUES
('RA101',2,1),
('RA202',1,3),
('RA303',1,4),
('RA404',1,5);

INSERT INTO flight_instances
(flight_id, aircraft_id, departure_date, departure_time, arrival_time, fare, status) VALUES
(1,1,'2026-12-05','08:30:00','09:20:00',79.00,'Scheduled'),
(1,1,'2026-12-06','08:30:00','09:20:00',79.00,'Scheduled'),
(2,2,'2026-12-05','12:00:00','13:30:00',129.00,'Scheduled'),
(2,2,'2026-12-06','12:00:00','13:30:00',129.00,'Scheduled'),
(3,2,'2026-12-06','15:00:00','16:15:00',109.00,'Scheduled'),
(4,2,'2026-12-06','18:00:00','20:15:00',149.00,'Scheduled');
