# RamAir Version History

## Alpha
The initial source baseline included the customer and administrator interfaces, Express routes, MySQL schema/seed data, account authentication, flight search, booking creation, seat assignment, booking lookup, and cancellation.

## Beta
During Railway deployment, MySQL 8 authentication caused the application to crash. The database connection was updated for MySQL 8 public-key authentication, initialization was changed to connect to Railway's existing provisioned database, and the MySQL client was pinned to version 3.26.0.

## Production
The final classroom deployment added automatic demo-administrator initialization. The deployed application successfully returned `{"status":"ok","database":"connected"}` from `/api/health`. A customer booking was created and later shown as Cancelled, and the administrator dashboard/reservation list loaded live database data. Three users completed the workflow and provided feedback.
