
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import api from "../api";

export default function ListingDetails() {
  const { id } = useParams();

  const [listing, setListing] = useState(null);
  const [blocked, setBlocked] = useState([]);
  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);
  const [guestsCount, setGuestsCount] = useState(1);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();

  const token = localStorage.getItem("token");
  const isCustomer = Boolean(token && user?.role === "guest");
  const isHost = Boolean(token && user?.role === "host");

  const [reviews, setReviews] = useState({
    reviews: [],
    avg: 0,
    count: 0
  });

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");

  const fetchDetails = async () => {
    try {
      const [listingRes, bookingRes, reviewRes] = await Promise.all([
        api.get("/listings/" + id),
        api.get("/bookings/listing/" + id),
        api.get("/reviews/listing/" + id)
      ]);

      setListing(listingRes.data);
      setBlocked(bookingRes.data);
      setReviews(reviewRes.data);
    } catch (error) {
      setMsg(
        error.response?.data?.message ||
        "Unable to load property details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const excluded = [];

  blocked.forEach((booking) => {
    let date = new Date(booking.checkIn);
    const end = new Date(booking.checkOut);

    while (date < end) {
      excluded.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
  });

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const nights =
    checkIn && checkOut
      ? Math.round(
          (checkOut - checkIn) / (1000 * 60 * 60 * 24)
        )
      : 0;

  const totalPrice =
    nights > 0 && listing
      ? nights * listing.price
      : 0;

  const book = async () => {
    try {
      setMsg("");

      if (!isCustomer) {
        setMsg("Only customer accounts can book properties.");
        return;
      }

      if (!checkIn || !checkOut || nights <= 0) {
        setMsg("Please select valid check-in and check-out dates.");
        return;
      }

      if (
        Number(guestsCount) < 1 ||
        Number(guestsCount) > listing.maxGuests
      ) {
        setMsg("Please select a valid number of guests.");
        return;
      }

      setBookingLoading(true);

      const response = await api.post(
        "/bookings",
        {
          listingId: id,
          checkIn: formatDate(checkIn),
          checkOut: formatDate(checkOut),
          guestsCount: Number(guestsCount)
        },
        {
          headers: {
            Authorization: "Bearer " + token
          }
        }
      );

      setMsg(
        response.data.message ||
        "Booking created successfully!"
      );

      const bookingRes = await api.get(
        "/bookings/listing/" + id
      );

      setBlocked(bookingRes.data);
      setCheckIn(null);
      setCheckOut(null);
    } catch (error) {
      setMsg(
        error.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const submitReview = async () => {
    try {
      setReviewMsg("");

      if (!isCustomer) {
        setReviewMsg("Only customers can submit reviews.");
        return;
      }

      if (!comment.trim()) {
        setReviewMsg("Please enter your review.");
        return;
      }

      const response = await api.post(
        "/reviews",
        {
          listingId: id,
          rating: Number(rating),
          comment: comment.trim()
        },
        {
          headers: {
            Authorization: "Bearer " + token
          }
        }
      );

      setReviewMsg(
        response.data.message ||
        "Review submitted successfully!"
      );

      setComment("");
      setRating(5);

      const reviewRes = await api.get(
        "/reviews/listing/" + id
      );

      setReviews(reviewRes.data);
    } catch (error) {
      setReviewMsg(
        error.response?.data?.message ||
        "Unable to submit review."
      );
    }
  };

  if (loading) {
    return (
      <div className="details-loading">
        <div className="details-spinner"></div>
        <p>Preparing your stay...</p>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="details-loading">
        <h2>Property unavailable</h2>
        <p>{msg || "Property not found."}</p>
        <Link to="/">Return home</Link>
      </div>
    );
  }

  return (
    <div className="listing-details-page">

      <div className="details-topbar">
        <Link to="/" className="details-back">
          ← Explore StayNest
        </Link>

        <span className="details-brand">
          StayNest
        </span>
      </div>

      <main className="details-container">

        <div className="details-heading">
          <span className="details-eyebrow">
            DISCOVER YOUR NEXT ESCAPE
          </span>

          <h1>{listing.title}</h1>

          <p className="details-location">
            <span>⌖</span> {listing.location}
          </p>
        </div>

        <div className="details-gallery">
          {listing.images?.length > 0 ? (
            listing.images.slice(0, 5).map((image, index) => (
              <div
                className={`details-photo photo-${index + 1}`}
                key={index}
              >
                <img
                  src={image}
                  alt={`${listing.title} ${index + 1}`}
                />
              </div>
            ))
          ) : (
            <div className="details-no-image">
              Property images unavailable
            </div>
          )}
        </div>

        <div className="details-main-grid">

          <section className="details-information">

            <div className="details-property-summary">
              <div>
                <span className="details-label">
                  YOUR PRIVATE GETAWAY
                </span>

                <h2>About this stay</h2>
              </div>

              <div className="details-price-mobile">
                ₹{listing.price}
                <span> / night</span>
              </div>
            </div>

            <div className="details-features">
              <div>
                <span className="feature-symbol">⌂</span>
                <strong>{listing.propertyType || "Beautiful stay"}</strong>
                <small>Property type</small>
              </div>

              <div>
                <span className="feature-symbol">♙</span>
                <strong>{listing.maxGuests}</strong>
                <small>Maximum guests</small>
              </div>

              <div>
                <span className="feature-symbol">★</span>
                <strong>{Number(reviews.avg || 0).toFixed(1)}</strong>
                <small>{reviews.count} reviews</small>
              </div>
            </div>

            <div className="details-description">
              <h2>A place to feel at home.</h2>
              <p>{listing.description}</p>
            </div>

            <div className="details-review-section">
              <span className="details-label">
                GUEST EXPERIENCES
              </span>

              <h2>What guests are saying</h2>

              <div className="review-overview">
                <span>★</span>
                <strong>
                  {Number(reviews.avg || 0).toFixed(1)}
                </strong>
                <small>
                  Based on {reviews.count} reviews
                </small>
              </div>

              {reviews.reviews.length === 0 ? (
                <p className="details-empty">
                  No reviews yet. Be the first to share your experience!
                </p>
              ) : (
                <div className="details-reviews">
                  {reviews.reviews.map((review) => (
                    <div className="details-review-card" key={review._id}>
                      <div className="review-avatar">
                        {(review.guest?.name || "G")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div>
                        <strong>
                          {review.guest?.name || "Guest"}
                        </strong>

                        <p className="review-rating">
                          {"★".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}
                          <span> {review.rating}/5</span>
                        </p>

                        <p>{review.comment}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {isCustomer && (
                <div className="details-write-review">
                  <h3>Share your experience</h3>

                  <label>How was your stay?</label>

                  <select
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                  >
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Very Good</option>
                    <option value="3">3 - Good</option>
                    <option value="2">2 - Poor</option>
                    <option value="1">1 - Very Poor</option>
                  </select>

                  <textarea
                    placeholder="Tell us about your experience..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows="4"
                  />

                  <button
                    className="details-review-button"
                    onClick={submitReview}
                  >
                    Submit review
                  </button>

                  {reviewMsg && (
                    <p className="details-feedback">{reviewMsg}</p>
                  )}
                </div>
              )}
            </div>
          </section>

          <aside className="details-booking-column">

            <div className="details-booking-card">

              <span className="details-label">
                YOUR STAY AWAITS
              </span>

              <div className="details-booking-price">
  <strong>₹{listing.price}</strong>
  <span> / night</span>
</div>

{isCustomer && (
  <Link
    to={`/messages?listingId=${listing._id}`}
    className="details-contact-host-button"
  >
    <span>✉</span> Contact Host
  </Link>
)}

              <div className="details-booking-rating">
                ★ {Number(reviews.avg || 0).toFixed(1)}
                <span> · {reviews.count} reviews</span>
              </div>

              {isCustomer && (
                <>
                  <div className="booking-field">
                    <label>CHECK-IN</label>
                    <DatePicker
                      selected={checkIn}
                      onChange={(date) => {
                        setCheckIn(date);
                        setCheckOut(null);
                      }}
                      selectsStart
                      startDate={checkIn}
                      endDate={checkOut}
                      minDate={new Date()}
                      excludeDates={excluded}
                      placeholderText="Choose arrival"
                      dateFormat="dd MMM yyyy"
                    />
                  </div>

                  <div className="booking-field">
                    <label>CHECK-OUT</label>
                    <DatePicker
                      selected={checkOut}
                      onChange={setCheckOut}
                      selectsEnd
                      startDate={checkIn}
                      endDate={checkOut}
                      minDate={checkIn || new Date()}
                      excludeDates={excluded}
                      placeholderText="Choose departure"
                      dateFormat="dd MMM yyyy"
                    />
                  </div>

                  <div className="booking-field">
                    <label>GUESTS</label>
                    <select
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(e.target.value)}
                    >
                      {Array.from(
                        { length: Math.max(1, Number(listing.maxGuests) || 1) },
                        (_, index) => index + 1
                      ).map((count) => (
                        <option value={count} key={count}>
                          {count} {count === 1 ? "Guest" : "Guests"}
                        </option>
                      ))}
                    </select>
                  </div>

                  {nights > 0 && (
                    <div className="details-price-breakdown">
                      <p>
                        ₹{listing.price} × {nights} nights
                        <strong>₹{totalPrice.toLocaleString("en-IN")}</strong>
                      </p>

                      <div>
                        Total
                        <strong>
                          ₹{totalPrice.toLocaleString("en-IN")}
                        </strong>
                      </div>
                    </div>
                  )}

                  <button
                    className="details-book-button"
                    onClick={book}
                    disabled={
                      bookingLoading ||
                      !checkIn ||
                      !checkOut ||
                      nights <= 0 ||
                      Number(guestsCount) < 1 ||
                      Number(guestsCount) > listing.maxGuests
                    }
                  >
                    {bookingLoading
                      ? "Processing..."
                      : "Reserve your stay →"}
                  </button>

                  <p className="details-booking-note">
                    Choose your dates to reserve this property.
                  </p>

                  {msg && (
                    <p className="details-feedback">{msg}</p>
                  )}
                </>
              )}

              {isHost && (
                <div className="details-role-message">
                  <h3>Welcome, Host</h3>
                  <p>
                    Hosts cannot book properties. Manage your properties
                    and reservations from your dashboard.
                  </p>
                  <Link to="/dashboard">Open Host Dashboard →</Link>
                </div>
              )}

              {!token && (
                <div className="details-role-message">
                  <h3>Ready for a getaway?</h3>
                  <p>
                    Sign in with your customer account to book this stay.
                  </p>
                  <Link to="/login">Sign in to continue →</Link>
                  <Link to="/register">Create an account</Link>
                </div>
              )}

              {token && !isCustomer && !isHost && (
                <div className="details-role-message">
                  <h3>Admin account</h3>
                  <p>Admin accounts cannot book properties.</p>
                </div>
              )}

            </div>

            <div className="details-trust-card">
              <span>✦</span>
              <div>
                <strong>A stay worth remembering</strong>
                <p>Find comfort, discover places and make memories.</p>
              </div>
            </div>

          </aside>
        </div>
      </main>
    </div>
  );
}
