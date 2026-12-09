# Airbnb Clone

A full-stack Airbnb-inspired property rental booking web application built using React, Node.js, Express.js, and MongoDB.

## 🌐 Live Demo

- **Frontend:** [Add your Vercel URL here]
- **Backend:** [Add your Render URL here]

## 📌 Project Overview

This project is an Airbnb-inspired platform where guests can explore properties, register, log in, and book accommodations.

Hosts can register through an authorized registration process, create property listings, and manage reservations. Administrators can manage users and authorize hosts.

## 🚀 Features

### Guest Features
- User registration and login
- Browse available properties
- View property details
- Book properties
- View personal bookings
- Submit property reviews

### Host Features
- Authorized host registration with email OTP verification
- Host login
- Create property listings
- Manage property reservations

### Admin Features
- Admin login
- Admin dashboard
- Authorize host email addresses
- Manage platform activities

### Additional Features
- JWT-based authentication
- Password hashing using bcryptjs
- MongoDB Atlas database integration
- Email OTP verification using Nodemailer
- Interactive maps using React Leaflet
- Date selection using React DatePicker
- Responsive React frontend

## 🛠️ Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- HTML
- CSS
- React Router
- Axios
- React Leaflet

**Backend**
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT
- bcryptjs
- Nodemailer

**Deployment**
- Vercel – Frontend hosting
- Render – Backend hosting
- MongoDB Atlas – Cloud database

## 📂 Project Structure

```text
airbnb-clone/
│
├── client/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── scripts/
│   ├── index.js
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/venkatpg2006-coder/airbnb-clone.git
```

### 2. Backend Setup

```bash
cd airbnb-clone/server
npm install
```

Create a `.env` file inside the `server` folder:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password
PORT=5000
```

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd airbnb-clone/client
npm install
```

Create a `.env` file inside the `client` folder:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

## ☁️ Deployment

- Frontend deployed using Vercel.
- Backend deployed using Render.
- Database hosted on MongoDB Atlas.
- Environment variables configured separately in the hosting platforms.

## 🔐 Security

- Environment variables are stored separately.
- `.env` files are excluded from Git using `.gitignore`.
- Passwords are hashed using bcryptjs.
- Authentication is handled using JWT.
- 
## 🌐 Live Demo

- **Live Website:** https://airbnb-clone-three-ochre.vercel.app
- **Frontend Hosting:** Vercel
- **Backend Hosting:** Render
- **Database:** MongoDB Atlas

## 💻 GitHub Repository

[https://github.com/venkatpg2006-coder/airbnb-clone](https://github.com/venkatpg2006-coder/airbnb-clone)

## 👨‍💻 Developer

**Venkat M**

GitHub: [venkatpg2006-coder](https://github.com/venkatpg2006-coder)

## 📄 License

This project was developed for educational and portfolio purposes.
