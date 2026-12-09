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

  const fetchListings = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/listings", {
        params: {
          city: city,
          maxPrice: maxPrice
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
      <header className="header">
  <h1>Airbnb</h1>
  <p>Find your perfect stay anywhere.</p>

  {JSON.parse(localStorage.getItem("user") || "null")?.role === "host" && (
    <Link to="/dashboard">
      <button>Host Dashboard</button>
    </Link>
  )}
</header>
      <div className="filters">
        <input
          type="text"
          placeholder="Enter city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />

        <input
          type="number"
          placeholder="Maximum price"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
        />

        <button onClick={fetchListings}>Search</button>
      </div>

      <h2>Explore stays on the map</h2>

      {!loading && !error && (
        <ListingsMap listings={listings} />
      )}

      <h2>Explore available stays</h2>

      {loading && <p>Loading properties...</p>}

      {error && <p className="error">{error}</p>}

      {!loading && !error && listings.length === 0 && (
        <p>No properties found.</p>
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
    </div>
  );
}
