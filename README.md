# RamAir Airline Reservation System

RamAir is an academic airline reservation system built with **Node.js, Express, HTML, CSS, JavaScript, and MySQL**.

## Implemented Features

### Customer
- Register, login, and logout
- Search flights by origin, destination, and date
- View flight details and seat availability
- Add one or more fictional passengers
- Select a seat for each passenger
- Calculate the total fare
- Create a reservation with a unique booking reference
- Retrieve reservations
- Cancel a reservation and release the seats

### Administrator
- Separate administrator role
- Dashboard summary
- Add airports
- Add aircraft and automatically create seat records
- Create reusable flight numbers and dated flight instances
- Review reservations
- Customer access is blocked from administrator API routes

### Database / Integrity
- MySQL persistence
- Foreign keys and unique constraints
- Separate `flights` and `flight_instances` tables
- `booking_passengers` junction table
- Unique `(flight_instance_id, seat_id)` rule prevents duplicate seat assignments
- Booking creation uses a database transaction
- Simulated payment records only

## Setup Files Included
- `package.json`
- `.env.example`
- `schema.sql`
- `seed.sql`
- `README.md`
- `public/` with all HTML, CSS, and JavaScript pages

## Local Setup

### 1. Create the database
Import `schema.sql`, then `seed.sql`.

### 2. Configure environment variables
Copy `.env.example` to `.env` and enter your MySQL connection information.

Example:
```env
PORT=3000
SESSION_SECRET=change-me-to-a-long-random-value
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ramair
```

### 3. Install packages
```bash
npm install
```

### 4. Create a demo administrator
```bash
npm run create-admin -- admin@ramair.test Admin123!
```

### 5. Start the application
```bash
npm start
```

Then visit `http://localhost:3000`.

## Customer Account
Use the Register page to create a fictional customer account.

## Administrator Account
For the deployed course demo, database initialization creates a demo administrator account automatically.
- Email: `admin@ramair.test`
- Password: `Admin123!`

For local setup, the same account can also be created with:
```bash
npm run create-admin -- admin@ramair.test Admin123!
```

## Sample Searches
The seed data includes:
- ABY → ATL on 2026-12-05 or 2026-12-06
- ATL → MCO on 2026-12-05 or 2026-12-06
- ATL → CLT on 2026-12-06
- ATL → DFW on 2026-12-06

## Browser-Only Interface Preview
Open `preview.html` directly in a browser to see a static example of the design.

**Important:** `preview.html` is only a visual preview. It is not proof that Node.js or MySQL ran successfully.

## Security and Validation
The project includes:
- bcrypt password hashing
- parameterized SQL queries
- server-side validation
- session authentication
- administrator role checks
- MySQL transactions for booking creation
- database constraints for duplicate-seat protection
- Helmet security headers

## Project Scope
A booking contains one dated flight instance and may contain multiple passengers. Payments are simulated. No real passenger or financial data should be entered.

## Architecture
The browser interface uses HTML, CSS, and JavaScript in `public/`. Client requests are handled by the Node.js/Express application in `server.js`. The server uses parameterized queries through `mysql2` to read and update the MySQL database. Authentication and administrator authorization are enforced on server routes.

## Prerequisites
- Node.js 20 or newer
- npm
- MySQL 8.x
- A browser

## Live Demo
Course demo: https://ramair-production.up.railway.app

Health check: https://ramair-production.up.railway.app/api/health

## Version History
- **Alpha:** initial complete RamAir application with customer search, registration/login, booking, seat assignment, cancellation, administrator pages, and MySQL schema.
- **Beta:** Railway/MySQL deployment compatibility fixes, including MySQL 8 authentication support and use of the provisioned Railway database.
- **Production:** pinned MySQL client compatibility, automatic demo administrator initialization, successful Railway deployment, live MySQL health check, customer booking/cancellation verification, administrator verification, and three-user evaluation.

The repository commit history preserves the actual development and deployment fixes that occurred.

## Screenshots and Test Evidence
Screenshots from the running application were collected for the course submission, including:
- live homepage
- `/api/health` showing the database connected
- confirmed customer booking
- cancelled customer booking
- administrator dashboard
- administrator reservation list

## Known Limitations
- One dated flight instance per booking; connecting itineraries are not implemented.
- Payment processing is simulated only.
- Demo flight inventory is limited.
- No formal identity-verification step is included beyond account login.
- User feedback noted that some navigation buttons can lead to the same destination and that some text could be larger.
- This is an academic system and is not intended for commercial airline operations.

## Remaining Submission Item
- Add the YouTube presentation URL to `Links.txt` and the resume after the video is uploaded.

## Railway Deployment (No Local Node/MySQL Required)

Railway can host both the Node.js service and MySQL database.

1. Put this project in a GitHub repository.
2. In Railway, create a new project and deploy the GitHub repository.
3. Add a MySQL database service to the same Railway project.
4. In the Node.js service, add references to the MySQL service variables:
   - `MYSQLHOST`
   - `MYSQLPORT`
   - `MYSQLUSER`
   - `MYSQLPASSWORD`
   - `MYSQLDATABASE`
5. Add `SESSION_SECRET` with a long random value.
6. Redeploy the Node.js service.
7. Generate a public Railway domain under the Node.js service's Networking settings.
8. Visit `/api/health`; a successful setup returns database status `connected`.

The app's start script runs `init-db.js` before `server.js`, so the required tables and demo flight data are created automatically on an empty database.

The deployed version initializes the demo administrator automatically. Do not expose the MySQL service publicly just to run the website; the Node.js service connects to it inside the Railway project.
