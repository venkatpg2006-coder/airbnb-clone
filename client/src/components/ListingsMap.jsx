
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from "react-leaflet";

import { useEffect } from "react";

import "leaflet/dist/leaflet.css";
import L from "leaflet";

import icon from "leaflet/dist/images/marker-icon.png";
import shadow from "leaflet/dist/images/marker-shadow.png";

L.Marker.prototype.options.icon = L.icon({
  iconUrl: icon,
  shadowUrl: shadow,
  iconAnchor: [12, 41],
  popupAnchor: [1, -34]
});

// Automatically adjusts the map when listings change
function MapUpdater({ listings }) {
  const map = useMap();

  useEffect(() => {
    if (listings.length === 0) {
      map.setView([20.5937, 78.9629], 5);
      return;
    }

    const positions = listings.map((listing) => [
      Number(listing.lat),
      Number(listing.lng)
    ]);

    if (positions.length === 1) {
      map.setView(positions[0], 13);
    } else {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, {
        padding: [50, 50],
        maxZoom: 13
      });
    }
  }, [listings, map]);

  return null;
}

export default function ListingsMap({ listings = [] }) {
  const withCoords = listings.filter((listing) => {
    if (
      listing.lat === null ||
      listing.lat === undefined ||
      listing.lng === null ||
      listing.lng === undefined ||
      listing.lat === "" ||
      listing.lng === ""
    ) {
      return false;
    }

    const lat = Number(listing.lat);
    const lng = Number(listing.lng);

    return (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  });

  return (
    <MapContainer
      center={[20.5937, 78.9629]}
      zoom={5}
      style={{
        height: "450px",
        width: "100%",
        borderRadius: "16px"
      }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />

      <MapUpdater listings={withCoords} />

      {withCoords.map((listing) => (
        <Marker
          key={listing._id}
          position={[
            Number(listing.lat),
            Number(listing.lng)
          ]}
        >
          <Popup>
            <div>
              <strong>{listing.title}</strong>
              <br />
              ₹{listing.price} / night
              <br />
              {listing.location}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
