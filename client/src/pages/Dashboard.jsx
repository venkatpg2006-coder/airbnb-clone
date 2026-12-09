
import { useEffect, useState } from "react";
import api from "../api";

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  const [listings, setListings] = useState([]);
  const [reservations, setReservations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [reservationsLoading, setReservationsLoading] = useState(true);

  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [updatingBooking, setUpdatingBooking] = useState("");

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    price: "",
    image: "",
    propertyType: "Hotel",
    bedrooms: "1",
    bathrooms: "1",
    maxGuests: "2"
  });

  const headers = {
    Authorization: "Bearer " + token
  };

  // LOAD MY PROPERTIES
  const loadListings = async () => {
    try {
      const response = await api.get("/listings/mine/all", {
        headers
      });

      setListings(response.data);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load properties"
      );
    } finally {
      setLoading(false);
    }
  };

  // LOAD CUSTOMER RESERVATIONS
  const loadReservations = async () => {
    try {
      const response = await api.get("/bookings/host/reservations", {
        headers
      });

      setReservations(response.data);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load reservations"
      );
    } finally {
      setReservationsLoading(false);
    }
  };

  // HANDLE FORM INPUTS
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // ADD NEW PROPERTY
  const addProperty = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      setSaving(true);

      const propertyData = {
        title: form.title,
        description: form.description,
        location: form.location,
        price: Number(form.price),
        images: form.image.trim() ? [form.image.trim()] : [],
        propertyType: form.propertyType,
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        maxGuests: Number(form.maxGuests)
      };

      const response = await api.post("/listings", propertyData, {
        headers
      });

      setListings((previous) => [
        response.data.listing || response.data,
        ...previous
      ]);

      setForm({
        title: "",
        description: "",
        location: "",
        price: "",
        image: "",
        propertyType: "Hotel",
        bedrooms: "1",
        bathrooms: "1",
        maxGuests: "2"
      });

      setShowForm(false);
      setMessage("Property added successfully!");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to add property"
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE PROPERTY
  const deleteListing = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this property?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete("/listings/" + id, {
        headers
      });

      setListings((previous) =>
        previous.filter((listing) => listing._id !== id)
      );

      setReservations((previous) =>
        previous.filter(
          (booking) => booking.listing?._id !== id
        )
      );

      setMessage("Property deleted successfully");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to delete property"
      );
    }
  };

  // CONFIRM OR CANCEL RESERVATION
  const updateReservation = async (bookingId, status) => {
    const action = status === "confirmed" ? "confirm" : "cancel";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this reservation?`
    );

    if (!confirmed) return;

    try {
      setUpdatingBooking(bookingId);
      setMessage("");

      await api.patch(
        `/bookings/host/reservations/${bookingId}/status`,
        { status },
        { headers }
      );

      await loadReservations();

      setMessage(`Reservation ${action}ed successfully.`);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to update reservation"
      );
    } finally {
      setUpdatingBooking("");
    }
  };

  // LOAD DASHBOARD DATA
  useEffect(() => {
    if (user?.role === "host" && token) {
      loadListings();
      loadReservations();
    } else {
      setLoading(false);
      setReservationsLoading(false);
    }
  }, []);

  if (!token || user?.role !== "host") {
    return (
      <div style={{ padding: "50px", textAlign: "center" }}>
        <h2>Access Denied</h2>
        <p>Only authorized hosts can access this dashboard.</p>
      </div>
    );
  }

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div style={{
      maxWidth: "1150px",
      margin: "30px auto",
      padding: "20px"
    }}>

      <h1>Host Dashboard</h1>
      <p>Manage your properties and customer reservations.</p>

      {message && (
        <p style={{
          padding: "12px",
          background: "#f2ece3",
          borderRadius: "8px"
        }}>
          {message}
        </p>
      )}

      {/* PROPERTY MANAGEMENT */}

      <h2>My Properties ({listings.length})</h2>

      <button
        onClick={() => setShowForm(!showForm)}
        style={{ margin: "15px 0", padding: "12px 20px" }}
      >
        {showForm ? "Close Form" : "+ Add New Property"}
      </button>

      {showForm && (
        <form
          onSubmit={addProperty}
          style={{
            display: "grid",
            gap: "14px",
            maxWidth: "600px",
            padding: "22px",
            border: "1px solid #ddd",
            borderRadius: "12px",
            marginBottom: "30px"
          }}
        >
          <h2>Add a New Property</h2>

          <label>Property Name</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Example: Sea View Hotel"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your property..."
            required
          />

          <label>Location</label>
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="Example: Chennai, Tamil Nadu"
            required
          />

          <label>Price per night (₹)</label>
          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            min="1"
            required
          />

          <label>Property Image URL</label>
          <input
            type="url"
            name="image"
            value={form.image}
            onChange={handleChange}
            placeholder="Paste a direct image URL"
          />

          <label>Property Type</label>
          <select
            name="propertyType"
            value={form.propertyType}
            onChange={handleChange}
          >
            <option value="Hotel">Hotel</option>
            <option value="Apartment">Apartment</option>
            <option value="Villa">Villa</option>
            <option value="House">House</option>
            <option value="Resort">Resort</option>
          </select>

          <label>Bedrooms</label>
          <input
            type="number"
            name="bedrooms"
            value={form.bedrooms}
            onChange={handleChange}
            min="1"
            required
          />

          <label>Bathrooms</label>
          <input
            type="number"
            name="bathrooms"
            value={form.bathrooms}
            onChange={handleChange}
            min="1"
            required
          />

          <label>Maximum Guests</label>
          <input
            type="number"
            name="maxGuests"
            value={form.maxGuests}
            onChange={handleChange}
            min="1"
            required
          />

          <button type="submit" disabled={saving}>
            {saving ? "Adding Property..." : "Save Property"}
          </button>
        </form>
      )}

      {loading && <p>Loading properties...</p>}

      {!loading && listings.length === 0 && (
        <p>You haven't added any properties yet.</p>
      )}

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gap: "20px"
      }}>
        {listings.map((listing) => (
          <div
            key={listing._id}
            style={{
              border: "1px solid #ddd",
              padding: "15px",
              borderRadius: "12px"
            }}
          >
            {listing.images?.length > 0 && (
              <img
                src={listing.images[0]}
                alt={listing.title}
                style={{
                  width: "100%",
                  height: "180px",
                  objectFit: "cover",
                  borderRadius: "8px"
                }}
              />
            )}

            <h3>{listing.title}</h3>
            <p>{listing.location}</p>
            <p><strong>₹{listing.price}</strong> / night</p>

            <button onClick={() => deleteListing(listing._id)}>
              Delete Property
            </button>
          </div>
        ))}
      </div>

      {/* CUSTOMER RESERVATIONS */}

      <div style={{ marginTop: "50px" }}>
        <h2>Customer Reservations ({reservations.length})</h2>

        <p>Customers who have booked your properties.</p>

        {reservationsLoading && <p>Loading reservations...</p>}

        {!reservationsLoading && reservations.length === 0 && (
          <p>No customer reservations found yet.</p>
        )}

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px"
        }}>
          {reservations.map((booking) => (
            <div
              key={booking._id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "12px",
                padding: "20px",
                background: "#fff"
              }}
            >
              <h3>
                {booking.listing?.title || "Property"}
              </h3>

              <p>
                <strong>Location:</strong>{" "}
                {booking.listing?.location || "Not available"}
              </p>

              <hr />

              <h4>Customer Details</h4>

              <p>
                <strong>Name:</strong>{" "}
                {booking.guest?.name || "Unavailable"}
              </p>

              <p>
                <strong>Email:</strong>{" "}
                {booking.guest?.email || "Unavailable"}
              </p>

              <hr />

              <p>
                <strong>Check-in:</strong>{" "}
                {formatDate(booking.checkIn)}
              </p>

              <p>
                <strong>Check-out:</strong>{" "}
                {formatDate(booking.checkOut)}
              </p>

              <p>
                <strong>Guests:</strong> {booking.guestsCount}
              </p>

              <p>
                <strong>Total Amount:</strong> ₹{booking.totalPrice}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                <span style={{ textTransform: "capitalize" }}>
                  {booking.status}
                </span>
              </p>

              {booking.status === "pending" && (
                <div style={{
                  display: "flex",
                  gap: "10px",
                  marginTop: "15px",
                  flexWrap: "wrap"
                }}>
                  <button
                    disabled={updatingBooking === booking._id}
                    onClick={() =>
                      updateReservation(booking._id, "confirmed")
                    }
                  >
                    Confirm Booking
                  </button>

                  <button
                    disabled={updatingBooking === booking._id}
                    onClick={() =>
                      updateReservation(booking._id, "cancelled")
                    }
                  >
                    Cancel Booking
                  </button>
                </div>
              )}

              {updatingBooking === booking._id && (
                <p>Updating reservation...</p>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
