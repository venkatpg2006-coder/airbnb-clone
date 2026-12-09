
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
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

  // Review states
  const [reviews, setReviews] = useState({
    reviews: [],
    avg: 0,
    count: 0
  });

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");

  // Fetch property, bookings and reviews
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

  // Convert booked date ranges into unavailable dates
  const excluded = [];

  blocked.forEach((booking) => {
    let date = new Date(booking.checkIn);
    const end = new Date(booking.checkOut);

    while (date < end) {
      excluded.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
  });

  // Format dates without timezone shifting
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

  // Create booking
  const book = async () => {
    try {
      setMsg("");

      const token = localStorage.getItem("token");

      if (!token) {
        setMsg("Please log in before booking.");
        return;
      }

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
    }
  };

  // Submit review
  const submitReview = async () => {
    try {
      setReviewMsg("");

      const token = localStorage.getItem("token");

      if (!token) {
        setReviewMsg("Please log in before submitting a review.");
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
        response.data.message || "Review submitted successfully!"
      );

      setComment("");
      setRating(5);

      // Refresh reviews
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
    return <p>Loading property details...</p>;
  }

  if (!listing) {
    return <p>{msg || "Property not found."}</p>;
  }

  return (
    <div style={{
      padding: "25px",
      maxWidth: "900px",
      margin: "auto"
    }}>

      <h1>{listing.title}</h1>

      <p>{listing.location}</p>

      <p>{listing.description}</p>

      <h3>₹{listing.price} / night</h3>

      <p>Maximum guests: {listing.maxGuests}</p>

      <hr />

      {/* BOOKING SECTION */}

      <h2>Book your stay</h2>

      <p>Check-in date</p>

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
        placeholderText="Select check-in"
      />

      <p>Check-out date</p>

      <DatePicker
        selected={checkOut}
        onChange={setCheckOut}
        selectsEnd
        startDate={checkIn}
        endDate={checkOut}
        minDate={checkIn || new Date()}
        excludeDates={excluded}
        placeholderText="Select check-out"
      />

      <p>Number of guests</p>

      <input
        type="number"
        min="1"
        max={listing.maxGuests}
        value={guestsCount}
        onChange={(e) => setGuestsCount(e.target.value)}
      />

      {nights > 0 && (
        <div>
          <p>{nights} nights × ₹{listing.price}</p>
          <h3>Total: ₹{totalPrice}</h3>
        </div>
      )}

      <button
        onClick={book}
        disabled={
          !checkIn ||
          !checkOut ||
          nights <= 0 ||
          Number(guestsCount) < 1 ||
          Number(guestsCount) > listing.maxGuests
        }
        style={{
          marginTop: "15px",
          padding: "12px 25px",
          background: "#ff385c",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer"
        }}
      >
        Book now
      </button>

      <p>{msg}</p>

      <hr />

      {/* REVIEWS SECTION */}

      <h2>Guest Reviews</h2>

      <h3>
        ⭐ {reviews.avg.toFixed(1)} ({reviews.count} reviews)
      </h3>

      {reviews.reviews.length === 0 ? (
        <p>No reviews yet.</p>
      ) : (
        reviews.reviews.map((review) => (
          <div key={review._id}>
            <p>
              <strong>
                {review.guest?.name || "Guest"}
              </strong>
            </p>

            <p>
              {review.rating}/5 - {review.comment}
            </p>

            <hr />
          </div>
        ))
      )}

      {/* REVIEW FORM */}

      <h3>Write a Review</h3>

      <label>Rating:</label>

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

      <br /><br />

      <textarea
        placeholder="Write your experience..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows="4"
        style={{
          width: "100%",
          padding: "12px",
          borderRadius: "8px",
          border: "1px solid #ccc"
        }}
      />

      <br /><br />

      <button
        onClick={submitReview}
        style={{
          padding: "12px 25px",
          background: "#ff385c",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer"
        }}
      >
        Submit Review
      </button>

      <p>{reviewMsg}</p>

    </div>
  );
}
