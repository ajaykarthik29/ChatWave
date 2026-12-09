# 💬 ChatWave – Real-Time Chat Application

ChatWave is a real-time one-to-one messaging application built using the **MERN Stack** and **Socket.IO**. It allows users to register, log in, connect with friends, and exchange messages instantly.

Messages are stored in MongoDB, allowing users to access their previous conversations even after refreshing the application.

## 🌐 Live Demo

- **Frontend:** https://chat-wave-roan-beta.vercel.app
- **Backend API:** https://chatwave-api-cl6d.onrender.com

## ✨ Features

- **User Authentication:** Secure registration and login using JWT.
- **Password Security:** Password hashing using bcrypt.
- **Friend Management:** Search for users and add friends.
- **Real-Time Messaging:** Instant one-to-one messaging using Socket.IO.
- **Message History:** Store and retrieve conversations from MongoDB.
- **Unread Notifications:** Display unread message counts.
- **Private Conversations:** Authenticated users communicate through private chat rooms.
- **Responsive Interface:** Dark-themed chat interface with purple accents.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Axios
- React Router DOM
- Socket.IO Client
- Lucide React
- CSS3

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- Socket.IO
- JSON Web Token (JWT)
- bcryptjs
- CORS
- dotenv

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting
- MongoDB Atlas – Database hosting
- GitHub – Version control

## 📂 Project Structure

```text
ChatWave/
│
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── ChatWindow.jsx
│       │   ├── Sidebar.jsx
│       │   └── UserSearch.jsx
│       │
│       ├── context/
│       │   └── AuthContext.jsx
│       │
│       ├── pages/
│       │   ├── Login.jsx
│       │   └── Register.jsx
│       │
│       ├── services/
│       │   └── api.js
│       │
│       ├── socket/
│       │   └── socket.js
│       │
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
│
├── server/
│   ├── config/
│   │   └── db.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   └── Message.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   └── messageRoutes.js
│   │
│   ├── socket/
│   │   └── socketHandler.js
│   │
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/ajaykarthik29/ChatWave.git
cd ChatWave
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5002
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Start the backend server:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5002`

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5002/api
VITE_SOCKET_URL=http://localhost:5002
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## 🔐 Authentication and Security

- JWT-based authentication.
- Password hashing using bcrypt.
- Protected API routes.
- Authenticated Socket.IO connections.
- Private conversation rooms.
- Environment variables for sensitive configuration.

**Important:** Never upload `.env` files, MongoDB credentials, or JWT secrets to GitHub.

## 💬 Real-Time Messaging Workflow

1. A user registers or logs in.
2. The server validates credentials and generates a JWT.
3. The authenticated user connects to the Socket.IO server.
4. Users search for and add friends.
5. A private conversation room is established.
6. Messages are sent through Socket.IO.
7. Messages are saved in MongoDB.
8. The recipient receives the message instantly.
9. Unread notifications are updated when the recipient is not viewing that conversation.

## 🚀 Deployment

The application is deployed using:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Source Code | GitHub |

### Frontend Environment Variables

Configure these in Vercel:

```env
VITE_API_URL=https://chatwave-api-cl6d.onrender.com/api
VITE_SOCKET_URL=https://chatwave-api-cl6d.onrender.com
```

### Backend Environment Variables

Configure these in Render:

```env
PORT=5002
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_production_secret
CLIENT_URL=https://chat-wave-roan-beta.vercel.app
```

## 🔮 Future Enhancements

- Group conversations
- Image and file sharing
- Online/offline user status
- Typing indicators
- Message read receipts
- Message deletion and editing
- User profile customization

## 👨‍💻 Author

**Ajay Karthik**

B.Tech – Computer Science and Engineering  
Specialization: Cybersecurity

GitHub: https://github.com/ajaykarthik29

---

⭐ If you find this project interesting, consider giving the repository a star!

**ChatWave – Connect. Chat. Communicate.**