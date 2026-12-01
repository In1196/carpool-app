# Carpool Coordination App (MERN Stack)

A full-stack web application designed to simplify carpool management for families and groups. Users can create carpools, coordinate schedules, view driving routes, and communicate through a real-time message board.

## 🚗 Features

- **User Authentication**: Secure registration and login system with session management
- **Carpool Creation**: Set up carpools with multiple families and destinations
- **Interactive Scheduling**: 
  - Visual date range selection
  - Toggle specific weekdays
  - Add/remove individual dates
- **Route Planning**: Integration with Google Maps for turn-by-turn directions to each family's pickup location
- **Real-Time Messaging**: Live message board using Socket.IO for instant communication between carpool members

## ⚠️ Current Status

This is a **functional prototype** demonstrating full-stack development capabilities. The core features are implemented and working, but the UI/UX and CSS styling are intentionally minimal at this stage. Visual design and responsive layout improvements are planned for future iterations.

## 🛠️ Tech Stack

Built with the **MERN stack** (MongoDB, Express, React, Node.js)

### Frontend
- **React** 19.0.0 with React Router for navigation
- **Vite** for fast development and optimized builds
- **Mapbox Search** for address autocomplete in registration
- **Google Maps API** (`@vis.gl/react-google-maps`) for route visualization
- **Socket.IO Client** for real-time messaging
- **Material-UI** toggle buttons for UI components
- **date-fns** for date manipulation

### Backend
- **Node.js** with **Express** 5.1.0
- **MongoDB** for data persistence
- **Socket.IO** for WebSocket connections
- **bcrypt** for password hashing
- **express-session** for user session management
- **CORS** configured for cross-origin requests

## 📋 Prerequisites

- Node.js (v18 or higher recommended)
- MongoDB installed and running locally
- Google Maps API key
- Mapbox API token

## 🚀 Installation

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd Carpool2
```

### 2. Set up the API server

```bash
cd carpool-api
npm install
```

Create a `.env` file in the `carpool-api` directory (you can copy from `.env.example`):
```env
SESSION_SECRET=your_session_secret_here
MONGODB_URI=mongodb://localhost:27017
PORT=8080
CLIENT_URL=http://localhost:5173
```

### 3. Set up the client

```bash
cd ../carpool-client
npm install
```

Create a `.env` file in the `carpool-client` directory (you can copy from `.env.example`):
```env
VITE_API_URL=http://localhost:8080
VITE_MAPBOX_TOKEN=your_mapbox_token_here
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
VITE_MAP_ID=your_map_id_here
```

For a deployed site, set `VITE_API_URL` to the public backend URL when building the client.
Vite embeds this value in the frontend build, so rebuild after changing it. The URL is public;
do not put secrets in `VITE_` variables. During local development, the API URL defaults to
`http://localhost:8080` if the setting is omitted.

## ▶️ Running the Application

### Start MongoDB
Ensure MongoDB is running on your local machine.

### Start the API server
```bash
cd carpool-api
npm run dev
```
The server will run on http://localhost:8080. For production, use `npm start` instead.

Sessions are stored in MongoDB, which must be reachable before the API starts.
For production, set `NODE_ENV=production`, `MONGODB_URI`, the exact frontend origin in
`CLIENT_URL`, and a unique `SESSION_SECRET` of at least 32 characters. Use HTTPS.
If the host terminates HTTPS at a trusted reverse proxy, set `TRUST_PROXY_HOPS` to
the number of trusted proxy hops specified by your hosting provider; otherwise leave
it unset. Do not guess this value.

The production session cookie is Secure, HttpOnly, and SameSite=Lax. This is suitable
for a same-site frontend and API; different domains may require cross-site cookies,
additional CSRF protection, and browser compatibility testing. Choose the hosting
layout before changing that policy.

### Start the client
```bash
cd carpool-client
npm run dev
```
The client will run on http://localhost:5173

### Run the API tests
```bash
cd carpool-api
npm test
```
The message privacy test uses an in-memory database fixture; it does not require MongoDB.
Unexpected API errors return a generic message to visitors; check the API server logs
for diagnostic details.

## 📱 Usage

1. **Register** - Create a new account or login with existing credentials
2. **Create a Carpool** - Set up your carpool with family names and destination
3. **Schedule** - Select the dates your carpool will operate using the date picker
4. **View Routes** - Get turn-by-turn directions to each family's location
5. **Message Board** - Communicate with other carpool members in real-time

Registration accepts 1–20 families and 1–500 valid dates. Names are limited to
100 characters, addresses to 250, descriptions to 500, and passwords to 72 UTF-8
bytes. Messages must contain text and are limited to 2,000 characters.

## 🔐 Security Features

- Password hashing with bcrypt
- Session-based authentication
- Protected routes requiring login
- CORS configuration for secure cross-origin requests
- Middleware for authentication checks
- Authenticated real-time connections and carpool-specific message delivery

## 🏗️ Project Structure

```
Carpool2/
├── carpool-api/          # Backend Express server
│   ├── routes/           # API route handlers (authentication, messages, routes, schedule)
│   ├── app.js            # Main server file
│   └── LoggedInOnlyMiddleware.js  # Authentication middleware
└── carpool-client/       # Frontend React application
    └── src/
        ├── components/   # React components (Header, Login, Register, etc.)
        ├── App.jsx       # Main app component
        ├── main.jsx      # Entry point
        └── assets/       # Static assets
```

## 🔮 Future Enhancements

- **UI/UX Overhaul** - Enhanced visual design, improved user experience, and modern styling
- **Responsive Design** - Mobile-friendly layouts and on-the-go accessibility
- Email/SMS notifications for schedule reminders
- Calendar integration (Google Calendar, iCal)
- Payment splitting for gas/expenses
- Driver rotation automation
- Mobile app (React Native)
- Group voting for schedule changes

## 📄 License

This project is open source and available for educational purposes.

## 👨‍💻 Author

Created as part of a software development certification program.

---

**Note**: This is a portfolio project demonstrating full-stack development skills including React, Node.js, Express, MongoDB, real-time communication with WebSockets, and API integration.
