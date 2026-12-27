# shop-api, now running the live RAFF storefront

The files of the course project are untouched. Everything that the live site needs on top of
them lives in new folders, written the same way:

```
features/customers/    sign up, sign in and the profile of a shopper
features/orders/       the checkout order and the dashboard list of orders
features/admins/       the dashboard sign in
features/dashboard/    the numbers on the dashboard
features/activity/     one row for every admin action
features/health/       GET /api/health
middlewares/customerAuth.js, middlewares/adminAuth.js
validations/customer.validation.js, validations/order.validation.js, validations/admin.validation.js
utils/serializers.js, utils/signToken.js, utils/escapeRegex.js
```

`app.js` gained only the require lines and the `app.use` lines that mount them.

## Environment variables

| name | what it is |
| --- | --- |
| `DATABASE_URL` | the MongoDB Atlas connection string, database name `raff` |
| `JWT_SECRET` | the key that signs the customer and admin tokens |
| `JWT_EXPIRES_IN` | how long a token lives, `8h` in production |
| `CORS_ORIGIN` | the front end addresses, comma separated |
| `MAIL_USER` | the Gmail account that sends the reset link |
| `MAIL_APP_PASSWORD` | the 16 letter app password of that Gmail account |
| `RESET_PASSWORD_URL` | the storefront reset page, the token is added after it |
| `PORT` | the port the server listens on, Render sets it |

## Routes

The course routes keep working as they were: `/api/products`, `/api/users`, `/api/auth`.

Added for the live site:

| method | route | what it does |
| --- | --- | --- |
| POST | `/api/customers/signup` | create a shopper account |
| POST | `/api/customers/login` | sign a shopper in, returns a token |
| GET | `/api/customers/me` | the signed in shopper |
| PATCH | `/api/customers/me` | change the name of the shopper |
| POST | `/api/customers/forgot-password` | mail a reset link to the shopper |
| PATCH | `/api/customers/reset-password/:token` | set the new password with the token from that link |
| POST | `/api/orders` | the storefront checkout |
| GET | `/api/orders/:id` | one order |
| POST | `/api/admin/auth/login` | sign the admin in |
| GET | `/api/admin/auth/me` | the signed in admin |
| GET | `/api/admin/stats` | the dashboard numbers |
| GET/POST | `/api/admin/products` | list and create products |
| GET/PATCH/DELETE | `/api/admin/products/:id` | read, update, soft delete |
| GET | `/api/admin/orders` | list the orders |
| PATCH | `/api/admin/orders/:id/status` | pending, confirmed or cancelled |
| GET | `/api/admin/activity-log` | what the admins did |
| GET | `/api/health` | the API and the database are alive |
