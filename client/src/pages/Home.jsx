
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
    image:
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=900"
  },
  {
    name: "Mountain Homes",
    description: "Escape into peaceful mountains",
    image:
      "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=900"
  },
  {
    name: "Modern Interiors",
    description: "Stay in stylish modern homes",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900"
  },
  {
    name: "Beachside Stays",
    description: "Wake up to beautiful views",
    image:
      "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=900"
  }
];

function BrandLogo() {
  return (
    <Link to="/" className="brand">
      <svg
        className="brand-icon"
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M9 40V21C9 12.7 15.7 6 24 6C32.3 6 39 12.7 39 21V40"
          stroke="#B58A55"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        <path
          d="M16 40V22C16 17.6 19.6 14 24 14C28.4 14 32 17.6 32 22V40"
          stroke="#B58A55"
          strokeWidth="2"
          strokeLinecap="round"
        />

        <path
          d="M24 31C18 29 17 23 18 20C24 20 28 24 24 31Z"
          fill="#183B32"
        />

        <path
          d="M19 23L24 30"
          stroke="#F8F5EF"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      <span>StayNest</span>
    </Link>
  );
}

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

  const fetchListings = async (
    searchCity = city,
    searchPrice = maxPrice
  ) => {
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
        <BrandLogo />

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

      {/* PANORAMIC HERO SECTION */}

      <Reveal>
        <section className="hero-section">
          <div className="hero-content">

            <span className="hero-eyebrow">
              ✦ DISCOVER EXTRAORDINARY PLACES
            </span>

            <h1>
              Find your
              <br />
              perfect escape.
            </h1>

            <p>
              Experience exceptional homestays, breathtaking
              destinations and unforgettable moments.
              Your next beautiful journey begins here.
            </p>

            <a href="#properties" className="hero-cta">
              Explore our stays <span>→</span>
            </a>

          </div>

          <div className="hero-caption">
            <span>EXPERIENCE THE EXTRAORDINARY</span>
            <span>01 / INDIA</span>
          </div>
        </section>
      </Reveal>

      {/* STAY CATEGORIES */}

      <Reveal delay={100}>
        <section className="categories-section">

          <div className="category-heading">
            <span className="eyebrow">FIND YOUR STYLE</span>

            <h2>Explore beautiful stays</h2>

            <p>
              From peaceful cottages to luxurious villas,
              find your perfect escape.
            </p>
          </div>

          <div className="categories-grid">
            {categories.map((category, index) => (
              <Reveal key={category.name} delay={index * 100}>
                <div className="category-card">

                  <div className="category-image">
                    <img
                      src={category.image}
                      alt={category.name}
                      loading="lazy"
                    />
                  </div>

                  <div className="category-info">
                    <h3>{category.name}</h3>
                    <p>{category.description}</p>
                  </div>

                </div>
              </Reveal>
            ))}
          </div>

        </section>
      </Reveal>

      {/* SEARCH SECTION */}

      <Reveal delay={150}>
        <section className="search-section">

          <div className="search-heading">
            <span>PLAN YOUR NEXT JOURNEY</span>

            <h2>Where would you like to stay?</h2>

            <p>
              Discover a beautiful place that matches your plans.
            </p>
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
              <span className="eyebrow">CURATED FOR YOU</span>

              <h2>Discover beautiful stays</h2>

              <p>
                Find your perfect place for your next journey.
              </p>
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

      {/* MAP SECTION */}

      <Reveal delay={250}>
        <section className="map-section" id="map">

          <div className="section-heading">

            <div>
              <span className="eyebrow">EXPLORE LOCATIONS</span>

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

        <BrandLogo />

        <p>
          Beautiful places. Memorable experiences.
          A place to call home.
        </p>

        <span>© 2026 StayNest. All rights reserved.</span>

      </footer>

    </div>
  );
}
