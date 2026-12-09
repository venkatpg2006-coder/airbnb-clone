
import { useEffect, useState } from "react";
import api from "../api";

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  const loadListings = async () => {
    try {
      const response = await api.get("/listings/mine/all", {
        headers: {
          Authorization: "Bearer " + token
        }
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

  const deleteListing = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this property?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete("/listings/" + id, {
        headers: {
          Authorization: "Bearer " + token
        }
      });

      setListings((previous) =>
        previous.filter((listing) => listing._id !== id)
      );

      setMessage("Property deleted successfully");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to delete property"
      );
    }
  };

  useEffect(() => {
    if (user?.role === "host" && token) {
      loadListings();
    } else {
      setLoading(false);
    }
  }, []);

  if (user?.role !== "host") {
    return <h2>Only hosts can access this dashboard.</h2>;
  }

  return (
    <div style={{ padding: "30px" }}>
      <h1>Host Dashboard</h1>
      <h2>My Properties</h2>

      {message && <p>{message}</p>}

      {loading && <p>Loading properties...</p>}

      {!loading && listings.length === 0 && (
        <p>You haven't added any properties yet.</p>
      )}

      {listings.map((listing) => (
        <div
          key={listing._id}
          style={{
            border: "1px solid #ddd",
            padding: "15px",
            marginBottom: "15px",
            borderRadius: "10px"
          }}
        >
          <h3>{listing.title}</h3>
          <p>{listing.location}</p>
          <p>₹{listing.price} / night</p>

          <button onClick={() => deleteListing(listing._id)}>
            Delete Property
          </button>
        </div>
      ))}
    </div>
  );
}
    