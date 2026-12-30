# PG's Fashion - Fashion E-commerce Platform 🛍️

> The repository-root [README](../README.md) is the primary guide for current setup, configuration, integrations, and troubleshooting.

PG's Fashion is a full-stack fashion storefront with product discovery, shopping features, optional Gemini-powered tools, and administrative functions.

![MERN Stack](https://img.shields.io/badge/Stack-MERN-blue)
![AI Powered](https://img.shields.io/badge/AI-Google%20Gemini-orange)
![Responsive](https://img.shields.io/badge/Design-Responsive-green)
![Dark Mode](https://img.shields.io/badge/UI-Dark%20Mode-black)

## ✨ Advanced Features

### 🤖 AI-Powered Experience
- **Voice Search:** Search for products using natural voice commands (Web Speech API).
- **Visual Search:** Upload images to find similar products in the inventory.
- **AI Stylist:** Get outfit suggestions for a product using Google Gemini AI.
- **Review Sentiment Analysis:** Generate Pros/Cons summaries for product reviews.
- **Smart Chatbot:** A fashion-aware assistant to help users navigate and find products.
- Gemini features require a valid `GEMINI_API_KEY`; they report unavailable status when it is not configured.

### 👓 Immersive & Personalized
- **Virtual Try-On (AR):** Visualise products in real-time using an AR webcam overlay.
- **Product Recommendations:** Rank products using category/brand matches from wishlist, bag, and order history, with top-rated products as the new-user fallback. This is a content-based scoring system, not a trained ML model.
- **Dark Mode:** Fully integrated dark theme for a modern browsing experience.

### 🛒 Core E-commerce
- **Secure Payments:** Integrated with Razorpay for a seamless checkout experience.
- **Email Notifications:** Automated order confirmations and status updates via Nodemailer.
- **Advanced Filtering:** Sort and filter by Category, Brand, Size, Color, and Price.
- **Bag & Wishlist:** Fully functional cart management and saved items list.
- **Address Management:** Save shipping address details to the account.

### 🛡️ Admin & Security
- **JWT Authentication:** Secure sessions using HttpOnly cookies.
- **Analytics Dashboard:** Visualized stats for Revenue, Orders, Inventory, and User growth.
- **Management:** Analytics dashboard and protected product/order management endpoints.

---

## 🚀 Tech Stack

**Frontend:**
- React.js (Hooks, Context)
- Redux (State Management)
- Tailwind CSS (Styling)
- React-Responsive-Carousel
- React-Icons

**Backend:**
- Node.js & Express.js
- MongoDB & Mongoose
- Google Gemini AI (Generative AI)
- Razorpay API (Payments)
- Nodemailer (Email)
- ImageKit.io (Media Hosting)

---

## 🛠️ Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/JitendraDubey2004/PG-s-Fashion.git
cd PG-s-Fashion
```

### 2. Backend Configuration
Create `backend/config/config.env` with the values required by the services you use:
```env
PORT=4000
DB_URI=your_mongodb_uri
GEMINI_API_KEY=your_google_gemini_key
GEMINI_MODEL=gemini-3.8-flash
RAZORPAY_API_KEY=your_razorpay_key
RAZORPAY_API_SECRET=your_razorpay_secret
JWT_SECRET=your_jwt_secret
YOUR_API_KEY=your_sms_api_key
SMPT_MAIL=your_email
SMPT_PASSWORD=your_app_password
```
Gemini-based stylist, visual search, chatbot, and review sentiment features are unavailable until `GEMINI_API_KEY` is configured. OTP login and email notifications also require their provider credentials. Product details shown in the storefront are sourced from saved catalog fields; missing seller-provided values are not fabricated.

Use Node.js 22 or later. Include the catalog database name in `DB_URI`; if it is omitted, Mongoose connects to the default `test` database. The storefront reads product records from that database's `myntraproducts` collection.

### ImageKit Product Images and Inventory
Set `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, and `IMAGEKIT_URL_ENDPOINT` in `backend/config/config.env`. The private key is used only by the backend and must not be added to frontend configuration. `IMAGEKIT_PRODUCT_FOLDER` defaults to `/products`.

An admin can use **Import Images from ImageKit** on the dashboard to create idempotent draft products from images in that folder. Imported drafts do not invent price, stock, or other product facts and stay out of the storefront and AI recommendations until details are completed and `isDraft` is changed to `false`. The dashboard lets admins set non-negative whole-number stock. Stock is rechecked and decremented transactionally when a verified payment becomes an order; checkout therefore requires a MongoDB replica set or another transaction-capable deployment (MongoDB Atlas supports this).

### 3. Install Dependencies
```bash
# Install backend dependencies (from the project root directory)
npm install

# Install frontend dependencies
cd frontend
npm install
```

### 4. Run the Application
```bash
# Run backend (from the project root directory)
npm run dev
# or npm start

# Run frontend (from the frontend directory in a new terminal)
cd frontend
npm start
```

---

## 📸 Project Architecture

- **Backend:** MVC (Model-View-Controller) architecture for clean separation of concerns.
- **Frontend:** Component-based architecture with Redux for centralized global state.
- **Middleware:** Custom authentication, error handling, and async-catch wrappers.
- **Database:** Optimized MongoDB indexing for fast product searches.

---

## 🤝 Contributing
This is proprietary software. Contributions are accepted by invitation only and require a written agreement covering the contribution's rights.

## 📄 License
Copyright (c) 2022-2026 Jitendra Dubey and PG's Fashion team. All rights reserved for original project material owned by them. See [LICENSE](./LICENSE).

Third-party dependencies and any third-party materials remain subject to their respective licenses and rights.

---
*Created with ❤️ by Jitendra Dubey & PG's Fashion team*
