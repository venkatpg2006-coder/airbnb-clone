
import { useEffect, useState } from "react";
import api from "../api";

const emptyForm = {
  title: "",
  description: "",
  location: "",
  price: "",
  image: "",
  propertyType: "Hotel",
  bedrooms: "1",
  bathrooms: "1",
  maxGuests: "2"
};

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
  const [editingId, setEditingId] = useState(null);
  const [updatingBooking, setUpdatingBooking] = useState("");

  const [form, setForm] = useState(emptyForm);

  const headers = {
    Authorization: "Bearer " + token
  };

  const loadListings = async () => {
    try {
      const response = await api.get("/listings/mine/all", { headers });
      setListings(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to load properties");
    } finally {
      setLoading(false);
    }
  };

  const loadReservations = async () => {
    try {
      const response = await api.get("/bookings/host/reservations", { headers });
      setReservations(response.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to load reservations");
    } finally {
      setReservationsLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const getPropertyData = () => ({
    title: form.title,
    description: form.description,
    location: form.location,
    price: Number(form.price),
    images: form.image.trim() ? [form.image.trim()] : [],
    propertyType: form.propertyType,
    bedrooms: Number(form.bedrooms),
    bathrooms: Number(form.bathrooms),
    maxGuests: Number(form.maxGuests)
  });

  const addProperty = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      setSaving(true);

      const response = await api.post("/listings", getPropertyData(), {
        headers
      });

      setListings((previous) => [
        response.data.listing || response.data,
        ...previous
      ]);

      resetForm();
      setMessage("Property added successfully!");
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to add property");
    } finally {
      setSaving(false);
    }
  };

  const editProperty = (listing) => {
    setEditingId(listing._id);

    setForm({
      title: listing.title || "",
      description: listing.description || "",
      location: listing.location || "",
      price: String(listing.price ?? ""),
      image: listing.images?.[0] || "",
      propertyType: listing.propertyType || "Hotel",
      bedrooms: String(listing.bedrooms ?? 1),
      bathrooms: String(listing.bathrooms ?? 1),
      maxGuests: String(listing.maxGuests ?? 2)
    });

    setShowForm(true);
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  const updateProperty = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      setSaving(true);

      const response = await api.put(
        "/listings/" + editingId,
        getPropertyData(),
        { headers }
      );

      const updatedListing = response.data.listing;

      setListings((previous) =>
        previous.map((listing) =>
          listing._id === editingId ? updatedListing : listing
        )
      );

      resetForm();
      setMessage("Property updated successfully!");
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to update property");
    } finally {
      setSaving(false);
    }
  };

  const deleteListing = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this property?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete("/listings/" + id, { headers });

      setListings((previous) =>
        previous.filter((listing) => listing._id !== id)
      );

      setReservations((previous) =>
        previous.filter((booking) => booking.listing?._id !== id)
      );

      setMessage("Property deleted successfully");
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to delete property");
    }
  };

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
      setMessage(
  `Reservation ${status === "confirmed" ? "confirmed" : "cancelled"} successfully.`
);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to update reservation");
    } finally {
      setUpdatingBooking("");
    }
  };

  useEffect(() => {
    if (user?.role === "host" && token) {
      loadListings();
      loadReservations();
    } else {
      setLoading(false);
      setReservationsLoading(false);
    }
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const totalRevenue = reservations
    .filter((booking) => booking.status === "confirmed")
    .reduce((sum, booking) => sum + Number(booking.totalPrice || 0), 0);

  const pendingCount = reservations.filter(
    (booking) => booking.status === "pending"
  ).length;

  const confirmedCount = reservations.filter(
    (booking) => booking.status === "confirmed"
  ).length;

  const getStatusClass = (status) => {
    if (status === "confirmed") return "host-status-confirmed";
    if (status === "cancelled") return "host-status-cancelled";
    return "host-status-pending";
  };

  if (!token || user?.role !== "host") {
    return (
      <div className="host-access-page">
        <div className="host-access-card">
          <span className="host-dashboard-eyebrow">STAYNEST HOST STUDIO</span>
          <h1>Access restricted</h1>
          <p>Only authorized hosts can access this dashboard.</p>
          <a href="/" className="host-primary-button">Return Home</a>
        </div>
      </div>
    );
  }

  return (
    <div className="host-dashboard-page">

      <header className="host-dashboard-hero">
        <div className="host-dashboard-topline">
  <span className="host-dashboard-brand">STAYNEST</span>

  <div className="host-dashboard-nav">
    <a href="/messages" className="host-messages-link">
      ✉ Messages
    </a>

    <span className="host-dashboard-role">HOST STUDIO</span>
  </div>
</div>

        <div className="host-dashboard-welcome">
          <div>
            <span className="host-dashboard-eyebrow">
              YOUR PROPERTY MANAGEMENT SPACE
            </span>

            <h1>Welcome back{user?.name ? `, ${user.name}` : ""}.</h1>

            <p>
              Manage your spaces, welcome your guests and grow your hosting journey.
            </p>
          </div>

          <button
            className="host-primary-button"
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setForm(emptyForm);
                setEditingId(null);
                setShowForm(true);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          >
            {showForm ? "Close form" : "+ Add a property"}
          </button>
        </div>
      </header>

      <main className="host-dashboard-container">

        {message && (
          <div className="host-dashboard-message">
            <span>{message}</span>
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        <section className="host-stats-grid">

          <div className="host-stat-card">
            <span className="host-stat-icon">⌂</span>
            <span className="host-stat-label">YOUR PROPERTIES</span>
            <strong>{loading ? "—" : listings.length}</strong>
            <p>Spaces you manage</p>
          </div>

          <div className="host-stat-card">
            <span className="host-stat-icon">✦</span>
            <span className="host-stat-label">RESERVATIONS</span>
            <strong>{reservationsLoading ? "—" : reservations.length}</strong>
            <p>Guest reservations received</p>
          </div>

          <div className="host-stat-card">
            <span className="host-stat-icon">◷</span>
            <span className="host-stat-label">AWAITING ACTION</span>
            <strong>{reservationsLoading ? "—" : pendingCount}</strong>
            <p>Pending reservations</p>
          </div>

          <div className="host-stat-card host-stat-highlight">
            <span className="host-stat-icon">₹</span>
            <span className="host-stat-label">CONFIRMED VALUE</span>
            <strong>
              {reservationsLoading
                ? "—"
                : `₹${totalRevenue.toLocaleString("en-IN")}`}
            </strong>
            <p>{confirmedCount} confirmed reservations</p>
          </div>

        </section>

        {showForm && (
          <section className="host-form-section" id="host-property-form">
            <div className="host-section-heading">
              <div>
                <span className="host-dashboard-eyebrow">
                  PROPERTY DETAILS
                </span>
                <h2>{editingId ? "Refine your property" : "List a new stay"}</h2>
                <p>
                  {editingId
                    ? "Update your property information."
                    : "Create a welcoming space for your future guests."}
                </p>
              </div>

              <button className="host-close-button" onClick={resetForm}>
                ×
              </button>
            </div>

            <form
              className="host-property-form"
              onSubmit={editingId ? updateProperty : addProperty}
            >
              <div className="host-form-field host-field-full">
                <label>PROPERTY NAME</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Example: The Garden Retreat"
                  required
                />
              </div>

              <div className="host-form-field host-field-full">
                <label>DESCRIPTION</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Tell guests what makes your property special..."
                  rows="4"
                  required
                />
              </div>

              <div className="host-form-field host-field-full">
                <label>FULL PROPERTY ADDRESS</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Street, area, city, state, PIN code, India"
                  required
                />
                <small>Enter a complete address to help place your property on the map.</small>
              </div>

              <div className="host-form-field">
                <label>PRICE PER NIGHT (₹)</label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  min="1"
                  placeholder="2500"
                  required
                />
              </div>

              <div className="host-form-field">
                <label>PROPERTY TYPE</label>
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
              </div>

              <div className="host-form-field host-field-full">
                <label>PROPERTY IMAGE URL</label>
                <input
                  type="url"
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="Paste a direct image URL"
                />
              </div>

              <div className="host-form-field">
                <label>BEDROOMS</label>
                <input
                  type="number"
                  name="bedrooms"
                  value={form.bedrooms}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>

              <div className="host-form-field">
                <label>BATHROOMS</label>
                <input
                  type="number"
                  name="bathrooms"
                  value={form.bathrooms}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>

              <div className="host-form-field">
                <label>MAXIMUM GUESTS</label>
                <input
                  type="number"
                  name="maxGuests"
                  value={form.maxGuests}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>

              <div className="host-form-actions host-field-full">
                <button type="submit" disabled={saving} className="host-primary-button">
                  {saving
                    ? editingId ? "Updating property..." : "Adding property..."
                    : editingId ? "Save property changes" : "Publish property"}
                </button>

                <button type="button" onClick={resetForm} className="host-secondary-button">
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="host-properties-section">
          <div className="host-section-heading">
            <div>
              <span className="host-dashboard-eyebrow">YOUR COLLECTION</span>
              <h2>My Properties</h2>
              <p>All the places you currently manage.</p>
            </div>
            <span className="host-section-count">
              {listings.length} {listings.length === 1 ? "PROPERTY" : "PROPERTIES"}
            </span>
          </div>

          {loading && <p className="host-loading-text">Loading your properties...</p>}

          {!loading && listings.length === 0 && (
            <div className="host-empty-state">
              <span>⌂</span>
              <h3>Your hosting journey starts here.</h3>
              <p>You haven't listed a property yet. Add your first stay to welcome guests.</p>
              <button
                className="host-primary-button"
                onClick={() => setShowForm(true)}
              >
                + Add your first property
              </button>
            </div>
          )}

          <div className="host-properties-grid">
            {listings.map((listing) => (
              <article className="host-property-card" key={listing._id}>
                <div className="host-property-image">
                  {listing.images?.[0] ? (
                    <img src={listing.images[0]} alt={listing.title} />
                  ) : (
                    <div className="host-property-no-image">STAYNEST</div>
                  )}
                  <span>{listing.propertyType || "Property"}</span>
                </div>

                <div className="host-property-content">
                  <h3>{listing.title}</h3>
                  <p className="host-property-location">⌖ {listing.location}</p>

                  <div className="host-property-facts">
                    <span>{listing.bedrooms ?? 1} Bedrooms</span>
                    <span>{listing.bathrooms ?? 1} Bathrooms</span>
                    <span>{listing.maxGuests ?? 2} Guests</span>
                  </div>

                  <div className="host-property-bottom">
                    <div>
                      <strong>₹{Number(listing.price || 0).toLocaleString("en-IN")}</strong>
                      <span>/ night</span>
                    </div>
                  </div>

                  <div className="host-property-actions">
                    <button
                      className="host-edit-button"
                      onClick={() => editProperty(listing)}
                    >
                      Edit property
                    </button>

                    <button
                      className="host-delete-button"
                      onClick={() => deleteListing(listing._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="host-reservations-section">
          <div className="host-section-heading">
            <div>
              <span className="host-dashboard-eyebrow">GUEST EXPERIENCE</span>
              <h2>Customer Reservations</h2>
              <p>Review the guests who have chosen your properties.</p>
            </div>
            <span className="host-section-count">
              {reservations.length} BOOKINGS
            </span>
          </div>

          {reservationsLoading && (
            <p className="host-loading-text">Loading reservations...</p>
          )}

          {!reservationsLoading && reservations.length === 0 && (
            <div className="host-empty-state host-reservations-empty">
              <span>✦</span>
              <h3>No reservations just yet.</h3>
              <p>Your guest bookings will appear here when customers reserve your properties.</p>
            </div>
          )}

          <div className="host-reservations-grid">
            {reservations.map((booking) => (
              <article className="host-reservation-card" key={booking._id}>
                <div className="host-reservation-top">
                  <div>
                    <span className="host-dashboard-eyebrow">PROPERTY RESERVED</span>
                    <h3>{booking.listing?.title || "Property"}</h3>
                    <p>⌖ {booking.listing?.location || "Location unavailable"}</p>
                  </div>

                  <span className={`host-reservation-status ${getStatusClass(booking.status)}`}>
                    {booking.status || "pending"}
                  </span>
                </div>

                <div className="host-guest-details">
                  <span className="host-guest-avatar">
                    {(booking.guest?.name || "G").charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <span>GUEST</span>
                    <strong>{booking.guest?.name || "Unavailable"}</strong>
                    <small>{booking.guest?.email || "Email unavailable"}</small>
                  </div>
                </div>

                <div className="host-reservation-info">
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
                    <strong>{booking.guestsCount}</strong>
                  </div>
                </div>

                <div className="host-reservation-bottom">
                  <div>
                    <span>TOTAL BOOKING VALUE</span>
                    <strong>₹{Number(booking.totalPrice || 0).toLocaleString("en-IN")}</strong>
                  </div>
                </div>

                {booking.status === "pending" && (
                  <div className="host-reservation-actions">
                    <button
                      className="host-confirm-button"
                      disabled={updatingBooking === booking._id}
                      onClick={() => updateReservation(booking._id, "confirmed")}
                    >
                      {updatingBooking === booking._id ? "Updating..." : "Confirm booking"}
                    </button>

                    <button
                      className="host-cancel-button"
                      disabled={updatingBooking === booking._id}
                      onClick={() => updateReservation(booking._id, "cancelled")}
                    >
                      Cancel booking
                    </button>
                  </div>
                )}

                {updatingBooking === booking._id && (
                  <p className="host-updating-text">Updating reservation...</p>
                )}
              </article>
            ))}
          </div>
        </section>

      </main>

      <footer className="host-dashboard-footer">
        <span>STAYNEST</span>
        <p>Thoughtful hosting. Memorable stays.</p>
      </footer>
    </div>
  );
}
