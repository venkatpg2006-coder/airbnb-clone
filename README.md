# Airbnb Clone

A full-stack Airbnb-inspired property rental web application where users can explore properties, view property details, check availability, and make bookings.

## Features

- User registration and login
- Browse available properties
- Search properties by location
- Filter properties by maximum price
- View detailed property information
- Property booking with date selection
- Check booking availability
- Submit and view property reviews
- Map view for properties
- Host dashboard to manage listings

## Tech Stack

**Frontend**
- React.js
- Vite
- CSS
- Axios
- React Router
- React Leaflet

**Backend**
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT Authentication
- bcryptjs

## Project Structure

```text
airbnb-clone/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── api.js
│   └── package.json
│
├── server/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── index.js
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/venkatpg2006-coder/airbnb-clone.git
cd airbnb-clone
```

### 2. Setup Backend

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Author

Venkat M

GitHub: [venkatpg2006-coder](https://github.com/venkatpg2006-coder)