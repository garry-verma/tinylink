# TinyLink 

A full-stack URL shortener built with the MERN stack (MongoDB, Express.js, React, Node.js).

## Features

- ✅ Shorten any URL with custom or auto-generated codes
- ✅ Track click statistics and analytics
- ✅ Responsive dashboard for managing links
- ✅ Real-time click tracking with atomic updates
- ✅ Copy-to-clipboard functionality
- ✅ Clean, modern UI with Tailwind CSS

## Tech Stack

- **Backend**: Node.js, Express.js, MongoDB (Mongoose)
- **Frontend**: React (Vite), TypeScript, Tailwind CSS
- **Database**: MongoDB Atlas
- **Deployment**: Render/Railway + Vercel/Netlify

## API Endpoints

### Public Routes
- `GET /` → Dashboard (frontend)
- `GET /code/:code` → Stats page (frontend)
- `GET /:code` → Redirect to target URL (302 if exists, 404 if not)
- `GET /healthz` → Health check (`{ "ok": true, "version": "1.0" }`)

### API Routes
- `POST /api/links` → Create link (409 if code exists)
- `GET /api/links` → List all links
- `GET /api/links/:code` → Get single link (404 if not found)
- `DELETE /api/links/:code` → Delete link (404 if not found, 204 on success)

## Installation & Setup

### Prerequisites
- Node.js 16+ and npm
- MongoDB Atlas account (or local MongoDB)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure your `.env` file:
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/tinylink?retryWrites=true&w=majority
PORT=5000
BASE_URL=http://localhost:3000
NODE_ENV=development
```

5. Start the backend server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to project root and install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Configure your `.env` file:
```env
VITE_API_URL=http://localhost:5000
VITE_BASE_URL=http://localhost:5000
```

4. Start the frontend development server:
```bash
npm run dev
```

The application will be running at:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## Database Schema

### Link Model
```javascript
{
  code: String,        // 6-8 alphanumeric characters, unique
  target: String,      // Valid URL with http:// or https://
  clicks: Number,      // Click count (default: 0)
  lastClicked: Date,   // Last click timestamp (null if never clicked)
  createdAt: Date      // Creation timestamp
}
```

## Deployment

### Backend (Railway/Render)

1. Create new project on Railway or Render
2. Connect your GitHub repository
3. Set environment variables:
   - `MONGO_URI`
   - `BASE_URL` (your frontend URL)
   - `NODE_ENV=production`
4. Deploy from `/backend` directory

### Frontend (Vercel/Netlify)

1. Create new project on Vercel or Netlify
2. Connect your GitHub repository
3. Set build configuration:
   - Build command: `npm run build`
   - Output directory: `dist`
4. Set environment variables:
   - `VITE_API_URL` (your backend URL)
   - `VITE_BASE_URL` (your frontend URL)
5. Deploy

### Database (MongoDB Atlas)

1. Create free cluster on MongoDB Atlas
2. Create database user
3. Whitelist your deployment IPs (or use 0.0.0.0/0 for all)
4. Get connection string and update `MONGO_URI`

## Testing with cURL

### Health Check
```bash
curl -i https://your-app.com/healthz
```

### Create Link
```bash
curl -X POST https://your-app.com/api/links \
  -H "Content-Type: application/json" \
  -d '{"code":"abc123","target":"https://example.com"}'
```

### Create Link (Auto-generated code)
```bash
curl -X POST https://your-app.com/api/links \
  -H "Content-Type: application/json" \
  -d '{"target":"https://example.com"}'
```

### Test Duplicate Code (Should return 409)
```bash
curl -X POST https://your-app.com/api/links \
  -H "Content-Type: application/json" \
  -d '{"code":"abc123","target":"https://another-example.com"}'
```

### Get All Links
```bash
curl https://your-app.com/api/links
```

### Get Single Link
```bash
curl https://your-app.com/api/links/abc123
```

### Test Redirect (Increments clicks)
```bash
curl -I https://your-app.com/abc123
```

### Verify Click Count Increment
```bash
curl https://your-app.com/api/links/abc123
```

### Delete Link
```bash
curl -X DELETE https://your-app.com/api/links/abc123
```

### Test Deleted Link (Should return 404)
```bash
curl -I https://your-app.com/abc123
```

## Validation Rules

- **Code**: 6-8 characters, letters and numbers only (`/^[A-Za-z0-9]{6,8}$/`)
- **Target**: Must be valid URL with `http://` or `https://` protocol
- **Uniqueness**: Codes must be unique across all links

## Features

### Dashboard (`/`)
- Table showing all links with sorting/filtering
- Add new link form with custom code option
- Copy short URLs to clipboard
- Delete links with confirmation
- Real-time statistics

### Stats Page (`/code/:code`)
- Detailed link analytics
- Copy buttons for both short and target URLs
- Click history and creation date
- Direct link to target URL

### Redirect (`/:code`)
- 302 redirect to target URL
- Atomic click counting
- Updates `lastClicked` timestamp
- 404 for non-existent codes

## License

MIT License - feel free to use this project for learning or commercial purposes.