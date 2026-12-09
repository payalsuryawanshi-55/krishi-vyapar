# Krishi Vyapar Management System

Full-stack MERN Agricultural Trading & Business Management ERP.

## Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS v4, Redux Toolkit, React Router DOM, React Hook Form, Zod, Lucide React, Sonner
- **Backend**: Node.js, Express.js (CommonJS), MongoDB + Mongoose, JWT, bcryptjs, Helmet, CORS, Zod, PDFKit, ExcelJS

## Local Development
1. **Backend**:
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run seed:owner
   npm run dev
   ```
2. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Production Deployment

### 1. Database (MongoDB Atlas)
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access (`0.0.0.0/0` for cloud hosting).
3. Copy your `MONGO_URI` connection string.

### 2. Backend (Render)
1. Push this repository to GitHub.
2. On [Render](https://render.com), click **New → Blueprint** (or **Web Service**) and connect your GitHub repo.
3. Set `MONGO_URI` and `CLIENT_URL` (your Vercel frontend URL) in Render Environment Variables.
4. Once deployed, run `npm run seed:owner` in Render Shell (or locally pointing `MONGO_URI` to Atlas) to create the Owner account.

### 3. Frontend (Vercel)
1. On [Vercel](https://vercel.com), import the same GitHub repository.
2. Set **Root Directory** to `frontend`.
3. Add Environment Variable: `VITE_API_URL=https://<your-render-backend>.onrender.com/api`.
4. Deploy and share the live Vercel URL with your client.
