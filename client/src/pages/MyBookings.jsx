
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setMsg("Please log in to view your bookings.");
          return;
        }

        const response = await api.get("/bookings/my-bookings", {
          headers: {
            Authorization: "Bearer " + token
          }
        });

        setBookings(response.data);
      } catch (error) {
        setMsg(
          error.response?.data?.message ||
          "Unable to load your bookings."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN");
  };

  if (loading) {
    return <p style={{ padding: "25px" }}>Loading your bookings...</p>;
  }

  return (
    <div style={{
      maxWidth: "1000px",
      margin: "auto",
      padding: "25px"
    }}>
      <h1>My Bookings</h1>

      {msg && <p>{msg}</p>}

      {!msg && bookings.length === 0 && (
        <div>
          <p>You haven't booked any properties yet.</p>
          <Link to="/">Explore Properties</Link>
        </div>
      )}

      {bookings.map((booking) => (
        <div
          key={booking._id}
          style={{
            border: "1px solid #ddd",
            borderRadius: "12px",
            padding: "20px",
            marginBottom: "20px"
          }}
        >
          <h2>
            {booking.listing?.title || "Property unavailable"}
          </h2>

          <p>
            Location: {booking.listing?.location || "Not available"}
          </p>

          <p>
            Check-in: {formatDate(booking.checkIn)}
          </p>

          <p>
            Check-out: {formatDate(booking.checkOut)}
          </p>

          <p>
            Guests: {booking.guestsCount}
          </p>

          <h3>Total: ₹{booking.totalPrice}</h3>

          <p>
            Status: <strong>{booking.status?.toUpperCase()}</strong>
          </p>

          {booking.listing?._id && (
            <Link to={`/listing/${booking.listing._id}`}>
              View Property
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}
