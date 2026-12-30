# PG's Fashion

PG's Fashion is a full-stack fashion e-commerce application. It includes a React storefront and a Node.js/Express API backed by MongoDB, with optional payment, media, email, SMS, and Gemini AI integrations.

## Features

- Product catalog with search, category/attribute filters, sorting, and pagination
- Product detail pages, reviews, recommendations, and visual search
- Authenticated accounts, saved addresses, wishlist, and shopping bag
- Server-calculated checkout totals, Razorpay signature verification, and stock checks
- Admin dashboard for products, orders, users, analytics, stock, and ImageKit image import
- Gemini-powered visual search, fashion chatbot, outfit stylist, and review summaries
- Personalized catalog recommendations and browser-based voice search
- Order email notifications and SMS OTP login when provider credentials are configured
- Responsive storefront and help pages

## AI and discovery features

Gemini features run through the backend using the Google Gen AI Interactions API. Set `GEMINI_API_KEY` to enable them; `GEMINI_MODEL` can override the default `gemini-3.8-flash`. The AI uses published catalog data, so useful results depend on having complete product details and reviews.

- **Visual search:** Upload a clothing or fashion image from **Search by photo**. Gemini Vision extracts descriptive keywords, then the app searches published product titles, brands, and categories for matches. This is keyword-based catalog matching, not pixel-level or embedding-based image similarity.
- **Fashion chatbot:** Ask the PG's Fashion Assistant about products and fashion choices. It receives up to 20 published products as catalog context and can link to matching product pages.
- **AI outfit stylist:** On a product page, **Complete The Look** asks Gemini to choose up to two complementary products from other categories for the same gender. It needs suitable published catalog items to suggest.
- **AI review summary:** Product review pages can show a short summary plus common pros and cons based on submitted reviews. The summary is unavailable when there are no reviews.
- **Personalized recommendations:** Signed-in shoppers can receive recommendations scored from their wishlist, bag, and order history, with product ratings as an additional signal. This is application-side content scoring, not a Gemini-generated or trained machine-learning model.
- **Voice search:** The search control can accept speech through the browser's Web Speech API where the browser supports it. This feature does not require a Gemini key.

AI responses are suggestions, not guarantees. Keep the Gemini key on the backend and configure it only in `backend/config/config.env`.

## Technology

- **Frontend:** React 17, Redux, React Router, Axios
- **Backend:** Node.js 22+, Express 4, Mongoose
- **Database:** MongoDB
- **Optional services:** Razorpay, ImageKit, Google Gemini, SMTP, Fast2SMS

## Requirements

- Node.js 22 or newer and npm
- MongoDB; use Atlas or another transaction-capable replica set for checkout
- Provider accounts and credentials only for the optional integrations you plan to use

## Local setup

The application is in the `PG's Fashion` subdirectory of this repository.

### Windows PowerShell

```powershell
git clone https://github.com/JitendraDubey2004/PG-s-Fashion.git
Set-Location "PG-s-Fashion\PG's Fashion"
npm install
Copy-Item backend\config\config.env.example backend\config\config.env
```

### macOS / Linux

```bash
git clone https://github.com/JitendraDubey2004/PG-s-Fashion.git
cd "PG-s-Fashion/PG's Fashion"
npm install
cp backend/config/config.env.example backend/config/config.env
```

Edit `backend/config/config.env` on your machine. **Never commit this file or paste its values into an issue or chat.** The real file is ignored by Git; use the checked-in `backend/config/config.env.example` as a template.

### Environment variables

| Variable | Needed for | Notes |
| --- | --- | --- |
| `PORT` | Backend | Defaults to `4000`. |
| `NODE_ENV` | Backend | Use `DEVELOPMENT` locally. Production must inject environment variables externally and set `PRODUCTION`. |
| `DB_URI` | Backend | MongoDB connection URI. Include the intended database name; product documents are read from its `myntraproducts` collection. |
| `JWT_SECRET` | Accounts | Use a long, random secret. |
| `RAZORPAY_API_KEY`, `RAZORPAY_API_SECRET` | Payments | Razorpay credentials; keep the secret on the backend. |
| `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `IMAGEKIT_URL_ENDPOINT` | Image import | The private key must remain backend-only. |
| `IMAGEKIT_PRODUCT_FOLDER` | Image import | Optional; defaults to `/products`. |
| `GEMINI_API_KEY` | Gemini features | Enables visual search, chatbot, outfit stylist, and review summaries. |
| `GEMINI_MODEL` | Gemini features | Optional; defaults to `gemini-3.8-flash`. |
| `YOUR_API_KEY` | SMS OTP | Fast2SMS authorization key. |
| `SMPT_SERVICE`, `SMPT_HOST`, `SMPT_PORT`, `SMPT_MAIL`, `SMPT_PASSWORD` | Email | Uses the exact `SMPT_*` spelling shown in the example file. Configure the fields required by your SMTP provider. |

Leave optional integrations unconfigured if you do not use them. Their related features will not be available until valid provider credentials are set.

## Run locally

Start the backend from the `PG's Fashion` application directory:

```bash
npm run dev
```

In a second terminal, from the same application directory:

```bash
cd frontend
npm install
npm start
```

The React development server runs at `http://localhost:3000` and proxies API requests to `http://localhost:4000`. The backend connects to MongoDB before it starts listening. The production frontend is served by Express from `frontend/build`; create it with:

```bash
cd frontend
npm run build
```

## Catalog and inventory

The API uses the `myntraproducts` collection in the database selected by `DB_URI`. A new database does not contain products automatically. If the storefront shows no products, check the selected database and collection and confirm the product records are published (`isDraft` is not `true`).

An authenticated admin can import images from the configured ImageKit folder in the dashboard. Imports are idempotent drafts keyed by ImageKit file ID. The importer derives a title from the filename but does not invent a price, stock quantity, or other product facts. Drafts remain hidden from the storefront until their product details are completed and they are explicitly published (`isDraft: false`). Admins can update stock to a non-negative whole number.

Stock is checked during bag updates and checkout. A verified payment is converted to an order with stock decrement and bag cleanup in a MongoDB transaction. For this reason, checkout requires a MongoDB replica set; MongoDB Atlas supports transactions. Use Razorpay test credentials and test payment methods while validating checkout.

## API overview

The Express API is mounted under `/api/v1`. Route groups cover:

- Accounts, authentication, addresses, and users
- Products, product reviews, and recommendations
- Bag, wishlist, order creation, and order history
- Razorpay payment setup and verification
- Coupons, visual search, chatbot, and stylist
- Admin product/order/user management, analytics, ImageKit import, and stock updates

Most account, bag, order, payment, and admin operations require authentication. Admin routes also require the admin role. Product search and filters are supplied as query parameters to `GET /api/v1/products`.

## Validation

Build the production frontend with `cd frontend && npm run build`. The backend package currently does not define an automated test suite; `npm test` is not configured.

## Troubleshooting

- **No products:** verify `DB_URI` selects the intended database, check its `myntraproducts` collection, and ensure products are published.
- **Database connection fails:** check the URI, credentials, Atlas network access, and that MongoDB is available.
- **Checkout fails on transactions:** use a replica set or MongoDB Atlas rather than a standalone MongoDB server.
- **AI, image import, payment, SMS, or email does not work:** configure the corresponding backend variables in `backend/config/config.env` and restart the backend.
- **Frontend API requests fail:** run the backend on the configured `PORT` (default `4000`) and use the frontend development server's configured proxy.

## Security and license

Keep secrets in the ignored backend `config.env` file or a deployment secret manager. Never put private provider keys in frontend code, commit environment files, or use production payment credentials for local testing.

This project is proprietary; see [LICENSE](<PG's Fashion/LICENSE>) for the project's rights notice. Third-party dependencies and materials remain subject to their respective licenses.
