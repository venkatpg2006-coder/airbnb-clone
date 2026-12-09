
import { Link } from "react-router-dom";

export default function ListingCard({ listing }) {
  return (
    <Link
      to={"/listing/" + listing._id}
      style={{
        textDecoration: "none",
        color: "inherit"
      }}
    >
      <div className="card">
        {listing.images && listing.images.length > 0 ? (
          <img
            src={listing.images[0]}
            alt={listing.title}
          />
        ) : (
          <div className="image-placeholder">
            No Image Available
          </div>
        )}

        <div className="card-content">
          <h3>{listing.title}</h3>
          <p>{listing.location}</p>
          <p>
            <strong>₹{listing.price}</strong> / night
          </p>
        </div>
      </div>
    </Link>
  );
}
