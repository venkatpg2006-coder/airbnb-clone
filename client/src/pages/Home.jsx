
import Reveal from "../Reveal";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api";
import ListingCard from "../components/ListingCard";
import ListingsMap from "../components/ListingsMap";

const categories = [
  {
    name: "Luxury Villas",
    description: "Relax in beautiful private villas",
    image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=700"
  },
  {
    name: "Mountain Homes",
    description: "Escape into peaceful mountains",
    image: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=700"
  },
  {
    name: "Modern Interiors",
    description: "Stay in stylish modern homes",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=700"
  },
  {
    name: "Beachside Stays",
    description: "Wake up to beautiful views",
    image: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=700"
  }
];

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
      <Reveal>
        <section
          style={{
            minHeight: "520px",
            margin: "35px 3%",
            borderRadius: "22px",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            backgroundImage:
              "linear-gradient(90deg, rgba(0,0,0,0.72), rgba(0,0,0,0.08)), url('https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1800')",
            backgroundSize: "cover",
            backgroundPosition: "center"
          }}
        >
          <div
            className="hero-content"
            style={{
              padding: "55px",
              maxWidth: "650px",
              color: "white"
            }}
          >
            <span
              style={{
                letterSpacing: "3px",
                fontWeight: "bold",
                fontSize: "13px"
              }}
            >
              ✦ YOUR NEXT GETAWAY STARTS HERE
            </span>

            <h1
              style={{
                fontSize: "clamp(38px, 6vw, 68px)",
                lineHeight: "1.12",
                margin: "22px 0"
              }}
            >
              Find a place
              <br />
              that feels like home.
            </h1>

            <p
              style={{
                fontSize: "18px",
                lineHeight: "1.7",
                color: "#f5f5f5"
              }}
            >
              Discover stunning homestays, peaceful escapes
              and unforgettable experiences across India.
            </p>

            <a
              href="#properties"
              style={{
                display: "inline-block",
                marginTop: "25px",
                padding: "15px 27px",
                background: "#c46e50",
                color: "white",
                borderRadius: "30px",
                textDecoration: "none",
                fontWeight: "bold"
              }}
            >
              Explore stays →
            </a>
          </div>
        </section>
      </Reveal>

      {/* STAY CATEGORIES */}
      <Reveal delay={100}>
        <section style={{ padding: "35px 4%" }}>
          <div style={{ marginBottom: "25px" }}>
            <span
              style={{
                color: "#b66c50",
                fontWeight: "bold",
                letterSpacing: "2px",
                fontSize: "12px"
              }}
            >
              FIND YOUR STYLE
            </span>

            <h2 style={{ fontSize: "32px", margin: "10px 0" }}>
              Explore beautiful stays
            </h2>

            <p style={{ color: "#777" }}>
              From peaceful cottages to luxurious villas,
              find your perfect escape.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
              gap: "22px"
            }}
          >
            {categories.map((category, index) => (
              <Reveal key={category.name} delay={index * 100}>
                <div
                  style={{
                    borderRadius: "16px",
                    overflow: "hidden",
                    background: "white",
                    boxShadow: "0 5px 22px rgba(0,0,0,0.09)"
                  }}
                >
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    style={{
                      width: "100%",
                      height: "210px",
                      objectFit: "cover",
                      display: "block"
                    }}
                  />

                  <div style={{ padding: "17px" }}>
                    <h3 style={{ margin: "0 0 8px" }}>
                      {category.name}
                    </h3>

                    <p
                      style={{
                        margin: 0,
                        color: "#777",
                        fontSize: "14px"
                      }}
                    >
                      {category.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      </Reveal>

      {/* SEARCH */}
      <Reveal delay={150}>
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
      </Reveal>

      {/* PROPERTY LISTINGS */}
      <Reveal delay={200}>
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
              <p>
                Try another destination or change your price filter.
              </p>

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
      </Reveal>

      {/* MAP */}
      <Reveal delay={250}>
        <section className="map-section" id="map">
          <div className="section-heading">
            <div>
              <span>EXPLORE LOCATIONS</span>
              <h2>Find stays on the map</h2>
              <p>
                Explore where your next adventure could take you.
              </p>
            </div>
          </div>

          {!loading && !error && (
            <ListingsMap listings={listings} />
          )}
        </section>
      </Reveal>

      {/* FOOTER */}
      <footer className="home-footer">
        <Link to="/" className="brand">
          <span className="brand-icon">⌂</span>
          Airbnb
        </Link>

        <p>
          Beautiful places. Memorable experiences.
          A place to call home.
        </p>

        <span>© 2026 Airbnb. All rights reserved.</span>
      </footer>

    </div>
  );
}
