
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api";
import ListingCard from "../components/ListingCard";
import ListingsMap from "../components/ListingsMap";

export default function Home() {
  const [listings, setListings] = useState([]);
  const [city, setCity] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  const fetchListings = async (searchCity = city, searchPrice = maxPrice) => {
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/listings", {
        params: {
          city: searchCity,
          maxPrice: searchPrice
        }
      });

      setListings(res.data);
    } catch (err) {
      console.log(err);
      setError("Unable to load properties. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  return (
    <div className="home">
      {/* NAVIGATION */}
      <nav className="home-nav">
        <Link to="/" className="brand">
          <span className="brand-icon">⌂</span>
          Airbnb
        </Link>

        <div className="nav-links">
          <a href="#properties">Explore stays</a>
          <a href="#map">Explore map</a>

          {user?.role === "admin" && (
            <Link to="/admin">Admin Dashboard</Link>
          )}

          {user?.role === "host" && (
            <Link to="/dashboard">Host Dashboard</Link>
          )}

          {user?.role === "guest" && (
            <Link to="/my-bookings">My Bookings</Link>
          )}

          {!user ? (
            <Link to="/login" className="nav-login">
              Sign in
            </Link>
          ) : (
            <>
              <span className="welcome-user">
                Hello, {user.name || "Guest"}
              </span>

              <button
                className="logout-button"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-label">
            ✦ YOUR NEXT GETAWAY STARTS HERE
          </span>

          <h1>
            Find a place
            <br />
            <span>that feels like home.</span>
          </h1>

          <p>
            Discover beautiful stays, peaceful spaces and
            unforgettable experiences across India.
          </p>

          <a href="#properties" className="hero-button">
            Explore stays →
          </a>
        </div>

        <div className="hero-decoration">
          <div className="hero-circle">
            <span>🏡</span>
          </div>

          <div className="hero-note">
            <strong>Feel at home.</strong>
            <span>Wherever you go.</span>
          </div>
        </div>
      </section>

      {/* SEARCH SECTION */}
      <section className="search-section">
        <div className="search-heading">
          <span>PLAN YOUR TRIP</span>
          <h2>Where would you like to stay?</h2>
        </div>

        <div className="filters">
          <div className="filter-field">
            <label>DESTINATION</label>
            <input
              type="text"
              placeholder="Try Chennai, Goa, Bengaluru..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <div className="filter-field">
            <label>MAXIMUM PRICE / NIGHT</label>
            <input
              type="number"
              placeholder="Enter your budget"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>

          <button onClick={() => fetchListings()}>
            Search stays →
          </button>
        </div>
      </section>

      {/* PROPERTY LISTINGS */}
      <section className="properties-section" id="properties">
        <div className="section-heading">
          <div>
            <span>CURATED FOR YOU</span>
            <h2>Discover beautiful stays</h2>
            <p>Find your perfect place for your next journey.</p>
          </div>

          <span className="property-count">
            {listings.length} properties
          </span>
        </div>

        {loading && (
          <p className="loading-message">
            Finding beautiful stays for you...
          </p>
        )}

        {error && <p className="error">{error}</p>}

        {!loading && !error && listings.length === 0 && (
          <div className="empty-state">
            <span>🏡</span>
            <h3>No properties found</h3>
            <p>Try another destination or change your price filter.</p>

            <button
              onClick={() => {
                setCity("");
                setMaxPrice("");
                fetchListings("", "");
              }}
            >
              Clear filters
            </button>
          </div>
        )}

        <div className="grid">
          {!loading &&
            listings.map((listing) => (
              <ListingCard
                key={listing._id}
                listing={listing}
              />
            ))}
        </div>
      </section>

      {/* MAP */}
      <section className="map-section" id="map">
        <div className="section-heading">
          <div>
            <span>EXPLORE LOCATIONS</span>
            <h2>Find stays on the map</h2>
            <p>Explore where your next adventure could take you.</p>
          </div>
        </div>

        {!loading && !error && (
          <ListingsMap listings={listings} />
        )}
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <Link to="/" className="brand">
          <span className="brand-icon">⌂</span>
          Airbnb
        </Link>

        <p>
          Beautiful places. Memorable experiences. A place to call home.
        </p>

        <span>© 2026 Airbnb. All rights reserved.</span>
      </footer>
    </div>
  );
}
