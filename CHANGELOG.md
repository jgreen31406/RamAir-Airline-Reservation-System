# Change Log

## Alpha
- Added the initial Node.js/Express application structure.
- Added customer registration/login, flight search, booking, seat selection, booking lookup, and cancellation.
- Added the MySQL schema, seed data, administrator pages, and responsive styling.

## Beta
- Fixed Railway/MySQL 8 authentication compatibility.
- Updated database initialization to use Railway's provisioned database instead of trying to create a new database.
- Added public-key retrieval support and pinned `mysql2` 3.26.0 for the deployed environment.

## Production
- Added automatic demo-administrator initialization for the deployed classroom version.
- Verified the Railway deployment and `/api/health` database connection.
- Verified a customer booking, booking retrieval, cancellation, and administrator reservation view.
- Completed three user evaluations and documented the recorded feedback.
- Added `package-lock.json` and final README/version-history updates.
