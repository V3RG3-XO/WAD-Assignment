# Programiz Clone Backend

## Run locally

1. Install Node.js 20 or newer and start MongoDB.
2. From this folder, run `npm install`.
3. Copy `.env.example` to `.env`, set `MONGO_URI` (or `MONGODB_URI`) to your MongoDB connection string, and set a long, private `ADMIN_API_KEY`.
4. Run `npm start`, then open `http://localhost:3000`.

The server serves the frontend and API on the same origin. If you open the frontend through VS Code Live Server on port `5500`, its API requests automatically target the backend on port `3000`. On first startup, empty tutorial, compiler, and pricing collections are populated with the site's starter content. Uploaded JPEG, PNG, and WebP files are served from `/uploads`. `CORS_ORIGINS` is optional; when set, use a comma-separated origin allowlist.

Run `npm test` for API smoke checks. They use mocked model methods and do not require a MongoDB server.

## API

- `GET /api/tutorials`, `GET /api/tutorials/:slug`
- `GET /api/compilers`, `GET /api/compilers/:language`
- `GET /api/pro-plans`, `GET /api/stats`
- `POST /api/contact`, `POST /api/pro-signups`
- `GET|POST /api/admin/tutorials`; `PUT|DELETE /api/admin/tutorials/:id`
- `GET|POST /api/admin/compilers`; `PUT|DELETE /api/admin/compilers/:id`
- `GET /api/admin/contact-messages`, `GET /api/admin/pro-signups`

Admin requests require `Authorization: Bearer <ADMIN_API_KEY>`. If no key is configured, admin routes are disabled. Admin image uploads use the multipart field name `image` and are limited to 5 MB.

This project stores PRO signup requests; it does not process payments or run submitted programs on the server.
