<img width="2876" height="1548" alt="Screenshot 2026-07-31 162035" src="https://github.com/user-attachments/assets/4e2d6e47-2e10-4b6c-98b4-ab117f442622" /># 🏡 Wanderlust Pro


**AI-powered villa & property booking platform** — a full-stack MERN application with natural language search, AI review summarization, and race-condition-safe booking, built to go beyond the typical "Airbnb clone" resume project.
<img width="2876" height="1548" alt="Screenshot 2026-07-31 162035" src="https://github.com/user-attachments/assets/b167f9b8-67c3-407f-865d-9171bfd93e80" />
<img width="2876" height="1556" alt="Screenshot 2026-07-31 162830" src="https://github.com/user-attachments/assets/823ec58e-74d3-4efe-86dc-ea023140ed62" />

### 🔗 [Live Demo](https://wanderlust-pro.vercel.app/)

> **Note:** The backend runs on Render's free tier, which spins down after 15 minutes of inactivity. The first request after idle time may take 30–60 seconds to respond while the server wakes up — subsequent requests are fast.

---

## ✨ Key Features

### 🤖 AI-Powered Features (Google Gemini API)
- **Natural language search** — type queries like *"a quiet mansion with a pool for 6 people near the mountains"* and the AI extracts structured filters (location, category, price range, guest count, amenities) and runs them against MongoDB. Uses schema-constrained JSON output (`responseSchema`) so extracted fields are always valid — no free-text hallucination slipping into a database query.
- **AI review summarization** — generates a short, honest summary of all guest reviews for a listing on demand, so users don't have to read every review individually.
- Both features use Gemini's `thinkingConfig` tuned to the lowest available level, since query parsing and summarization don't need deep reasoning — this cut response latency noticeably compared to default settings.

### 🏠 Core Platform
- Full CRUD for property listings, with image upload via Cloudinary
- Interactive location maps on each listing via Mapbox GL, with geocoding on create/edit
- User authentication (signup/login/logout) with owner-only edit/delete permissions
- Star-rated guest reviews (create/delete)
- Standard filters — category, country, price range — alongside AI search
- Search and filter state lives in the URL, so results survive back-navigation, refresh, and are shareable via link

### 📅 Booking System
- Date-range reservation flow with live availability shown per listing
- **Race-condition-safe double-booking prevention**: overlap checks and booking creation run inside a single MongoDB transaction, so two users can't simultaneously book the same dates
- "My Trips" dashboard to view and cancel upcoming bookings

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Tailwind CSS, Axios, react-hot-toast |
| Backend | Node.js, Express |
| Database | MongoDB Atlas (Mongoose) |
| AI | Google Gemini API (`@google/genai`) |
| Image Storage | Cloudinary |
| Maps & Geocoding | Mapbox GL JS |
| Deployment | Vercel (frontend), Render (backend) |

---

## 🏗️ Notable Engineering Decisions

- **Concurrency-safe bookings**: a naive "check for overlap, then insert" has a race condition — two simultaneous requests can both pass the check before either writes. Booking creation wraps the overlap query and the insert in a single MongoDB session transaction to close that gap.
- **Structured AI output over free-text parsing**: search queries are extracted into a strict JSON schema with enum-constrained fields (matching the actual category/amenity values in the database), rather than trusting the model to format text correctly — eliminates an entire class of "AI returned something unexpected" bugs.
- **URL-driven search state**: search/filter state is synced to URL query params instead of only living in component state, so the browser back button and page refresh restore results instead of resetting to the default view.
- **Decoupled search paths**: simple structured filters (category/country/price) query MongoDB directly and never touch the AI, reserving Gemini calls for genuinely ambiguous natural-language queries — keeps common interactions fast and free-tier quota efficient.

---
---
## Screenshots
<img width="2818" height="1546" alt="Screenshot 2026-07-31 162120" src="https://github.com/user-attachments/assets/7973bf41-ba31-4d7e-993d-4a23787cace5" />
<img width="2826" height="1536" alt="Screenshot 2026-07-31 162231" src="https://github.com/user-attachments/assets/dc98a848-b273-46ba-ab9a-d90d576cc456" />
<img width="2866" height="1502" alt="Screenshot 2026-07-31 162718" src="https://github.com/user-attachments/assets/98579408-949e-4447-88b3-985e02bacc64" />
<img width="2866" height="1532" alt="Screenshot 2026-07-31 162656" src="https://github.com/user-attachments/assets/3e441c41-522f-4c2d-824b-5e2e36e06059" />
<img width="2858" height="1532" alt="Screenshot 2026-07-31 162554" src="https://github.com/user-attachments/assets/e8f2f00b-206f-401e-854b-5a22d230c08a" />
<img width="2828" height="1516" alt="Screenshot 2026-07-31 162140" src="https://github.com/user-attachments/assets/7839ffaf-cef7-4a71-a39d-ae407a2dd716" />
<img width="2840" height="1540" alt="Screenshot 2026-07-31 162317" src="https://github.com/user-attachments/assets/ec355447-a09a-467c-b4a0-521080bb117e" />


---

## 🚀 Getting Started (Local Setup)

### Prerequisites
- Node.js ≥ 20
- MongoDB Atlas account (or local MongoDB)
- API keys: Google Gemini, Mapbox, Cloudinary

### Backend
```bash
git clone https://github.com/co-ff-ee/wanderlust-pro.git
cd wanderlust-pro
npm install
```

Create a `.env` file in the root with:
ATLASDB_URL=your_mongodb_connection_string
SECRET=your_session_secret
MAP_TOKEN=your_mapbox_token
GEMINI_API_KEY=your_gemini_api_key
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret

Run the backend:
```bash
node app.js
```

### Frontend
```bash
cd frontend
npm install
```

Create a `.env` file in `frontend/` with:
VITE_MAP_TOKEN=your_mapbox_token
VITE_API_URL=http://localhost:8080

Run the frontend:
```bash
npm run dev
```

---

## 📌 Roadmap

- [ ] Rate limiting on AI endpoints to protect free-tier quota
- [ ] Cache AI review summaries, regenerating only when new reviews are added
- [ ] Vector similarity search (MongoDB Atlas Vector Search) for "similar listings"
- [ ] Automated backend test coverage (Jest + Supertest)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
