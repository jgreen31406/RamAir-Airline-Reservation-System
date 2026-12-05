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
After running the create-admin command:
- Email: `admin@ramair.test`
- Password: `Admin123!`

## Sample Searches
The seed data includes:
- ABY → ATL on 2026-11-30 or 2026-12-01
- ATL → MCO on 2026-11-30 or 2026-12-01
- ATL → CLT on 2026-12-01
- ATL → DFW on 2026-12-01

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

## Alpha / Beta / Production
The course requires three genuine development cycles and Git tags:
```bash
git tag alpha
git tag beta
git tag production
```

Do not claim the tags or development evidence until the versions actually exist and are tested. See `docs/Version_Plan.md`.

## Evidence You Still Need to Collect
The source code alone does not prove successful execution. Collect real:
- screenshots of the running application
- screenshots or queries showing MySQL records
- Alpha, Beta, and Production evidence
- Codex CLI prompts, errors, corrections, and tests
- results from three actual user evaluation sessions
- GitHub commits/tags
- YouTube demonstration link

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

After the first deployment, create the demo admin account from the Railway service shell with:

```bash
npm run create-admin -- admin@ramair.test Admin123!
```

Do not expose the MySQL service publicly just to run the website; the Node.js service can connect to it privately inside the Railway project.
