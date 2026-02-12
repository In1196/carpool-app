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

Create a `.env` file in the `carpool-client` directory with your Google Maps API key:
```env
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
```

## ▶️ Running the Application

### Start MongoDB
Ensure MongoDB is running on your local machine.

### Start the API server
```bash
cd carpool-api
npm start
```
The server will run on http://localhost:8080

### Start the client
```bash
cd carpool-client
npm run dev
```
The client will run on http://localhost:5173

## 📱 Usage

1. **Register** - Create a new account or login with existing credentials
2. **Create a Carpool** - Set up your carpool with family names and destination
3. **Schedule** - Select the dates your carpool will operate using the date picker
4. **View Routes** - Get turn-by-turn directions to each family's location
5. **Message Board** - Communicate with other carpool members in real-time

## 🔐 Security Features

- Password hashing with bcrypt
- Session-based authentication
- Protected routes requiring login
- CORS configuration for secure cross-origin requests
- Middleware for authentication checks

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
