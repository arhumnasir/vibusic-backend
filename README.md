# Vibusic Backend

## Setup
1. Install dependencies: `npm install`
2. Configure `.env` (`MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `CLIENT_URL` are required).
3. Start the API: `npm run dev`

The API listens on port `5000` by default. The public Vibusic website uses `http://localhost:5173`; the admin panel uses `http://localhost:5174`.

## Public endpoints
- `GET /api/v1/public/plans` — active Premium plans
- `GET /api/v1/public/ads` — enabled home right-sidebar advertisements
- `GET /api/v1/notifications` — signed-in user's notifications

Admin announcements are stored as per-user notifications and appear in the website notification dropdown after sign-in. Admin advertisements with placement `right_sidebar` appear in the public website's right rail.

## Admin account
Configure `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`, then run `npm run create-admin`. Do not share `.env` or commit it to source control.


### Advertisement media uploads

Admin image/video uploads are stored under `uploads/ads` and served from `/uploads/ads/...`. Keep this folder on persistent storage in production and back it up. Supported formats: JPG, PNG, WEBP, GIF, MP4, WEBM and MOV. Maximum upload size: 10 MB for images and 50 MB for videos. The JSON request body limit is 70 MB to support base64 media uploads.

Ensure `CLIENT_URL` in `.env` contains both local frontends, for example `http://localhost:5173,http://localhost:5174`, so the website and admin panel can call the API. Never commit or share `.env`; use `.env.example` as a template.
