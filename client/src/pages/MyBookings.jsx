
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
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const getStatusClass = (status) => {
    const value = (status || "pending").toLowerCase();

    if (value === "confirmed" || value === "paid") return "status-confirmed";
    if (value === "cancelled") return "status-cancelled";
    if (value === "completed" || value === "delivered") return "status-completed";

    return "status-pending";
  };

  if (loading) {
    return (
      <div className="bookings-loading">
        <div className="bookings-spinner"></div>
        <p>Preparing your reservations...</p>
      </div>
    );
  }

  return (
    <div className="my-bookings-page">

      <header className="bookings-header">
        <div>
          <span className="bookings-eyebrow">
            YOUR STAYNEST JOURNEY
          </span>

          <h1>My Reservations</h1>

          <p>
            Every journey begins with a place to stay.
            Keep track of all your beautiful getaways.
          </p>
        </div>

        <div className="bookings-header-actions">
  <Link to="/messages" className="bookings-messages-button">
    ✉ Messages
  </Link>

  <Link to="/" className="bookings-explore-button">
    Explore stays →
  </Link>
</div>
      </header>

      <main className="bookings-container">

        <div className="bookings-summary">
          <div>
            <span className="bookings-summary-number">
              {bookings.length}
            </span>
            <span className="bookings-summary-label">
              Total reservations
            </span>
          </div>

          <span className="bookings-summary-icon">✦</span>
        </div>

        {msg && (
          <div className="bookings-message">
            {msg}
            {!localStorage.getItem("token") && (
              <Link to="/login"> Sign in</Link>
            )}
          </div>
        )}

        {!msg && bookings.length === 0 && (
          <div className="bookings-empty">
            <div className="bookings-empty-icon">⌂</div>

            <span className="bookings-eyebrow">
              YOUR NEXT ADVENTURE AWAITS
            </span>

            <h2>No reservations yet.</h2>

            <p>
              You haven't booked a property yet.
              Discover a beautiful place for your next getaway.
            </p>

            <Link to="/" className="bookings-explore-button">
              Discover beautiful stays →
            </Link>
          </div>
        )}

        <div className="bookings-list">
          {bookings.map((booking) => {
            const property = booking.listing;
            const image = property?.images?.[0];

            return (
              <article className="booking-card" key={booking._id}>

                <div className="booking-card-image">
                  {image ? (
                    <img
                      src={image}
                      alt={property?.title || "Property"}
                    />
                  ) : (
                    <div className="booking-image-placeholder">
                      StayNest
                    </div>
                  )}

                  <span className={`booking-status ${getStatusClass(booking.status)}`}>
                    {booking.status || "Pending"}
                  </span>
                </div>

                <div className="booking-card-content">

                  <div className="booking-card-heading">
                    <div>
                      <span className="bookings-eyebrow">
                        YOUR RESERVED STAY
                      </span>

                      <h2>
                        {property?.title || "Property unavailable"}
                      </h2>

                      <p className="booking-location">
                        ⌖ {property?.location || "Location unavailable"}
                      </p>
                    </div>
                  </div>

                  <div className="booking-details-grid">

                    <div>
                      <span>CHECK-IN</span>
                      <strong>{formatDate(booking.checkIn)}</strong>
                    </div>

                    <div>
                      <span>CHECK-OUT</span>
                      <strong>{formatDate(booking.checkOut)}</strong>
                    </div>

                    <div>
                      <span>GUESTS</span>
                      <strong>
                        {booking.guestsCount}{" "}
                        {Number(booking.guestsCount) === 1 ? "Guest" : "Guests"}
                      </strong>
                    </div>

                  </div>

                  <div className="booking-card-bottom">

                    <div>
                      <span className="booking-total-label">
                        TOTAL PRICE
                      </span>

                      <strong className="booking-total-price">
                        ₹{Number(booking.totalPrice || 0).toLocaleString("en-IN")}
                      </strong>
                    </div>

                    {property?._id && (
                      <Link
                        to={`/listing/${property._id}`}
                        className="booking-view-button"
                      >
                        View property →
                      </Link>
                    )}

                  </div>

                </div>
              </article>
            );
          })}
        </div>

      </main>

      <footer className="bookings-footer">
        <span>STAYNEST</span>
        <p>Find your place. Create your memories.</p>
      </footer>

    </div>
  );
}
