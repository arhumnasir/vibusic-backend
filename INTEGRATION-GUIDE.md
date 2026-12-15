# Vibusic three-project integration

Run the backend first on port 5000. Restore/fill the private values in `.env` before starting: `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`. Keep `CLIENT_URL=http://localhost:5173,http://localhost:5174`.

Then run the public frontend on port 5173 and the admin panel on port 5174. Both `.env` files point to `http://localhost:5000/api/v1`.

The public website sign-up/sign-in now uses the backend; likes, playlists, download metadata, and notifications are user-authenticated. Admin announcements are persisted as notifications for active users. Admin advertisements should be assigned to `Home right sidebar`; active campaigns are returned by `/api/v1/public/ads`. Premium plans are served by `/api/v1/public/plans`.

No payment gateway is configured in the supplied backend. The public Premium page displays active plans but selecting a plan does not collect money or activate a subscription. Admin plan assignment remains a complimentary grant.

Do not commit or share `.env`.
