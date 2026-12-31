
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import L from "leaflet";

import icon from "leaflet/dist/images/marker-icon.png";
import shadow from "leaflet/dist/images/marker-shadow.png";

L.Marker.prototype.options.icon = L.icon({
  iconUrl: icon,
  shadowUrl: shadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: shadow
});

export default function ListingsMap({ listings = [] }) {
  const withCoords = listings.filter((listing) => {
    const lat = Number(listing.lat);
    const lng = Number(listing.lng);

    return (
      listing.lat !== null &&
      listing.lat !== undefined &&
      listing.lat !== "" &&
      listing.lng !== null &&
      listing.lng !== undefined &&
      listing.lng !== "" &&
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  });

  const positions = withCoords.map((listing) => [
    Number(listing.lat),
    Number(listing.lng)
  ]);

  const center = positions.length
    ? positions[0]
    : [13.0827, 80.2707];

  const bounds = positions.length ? positions : undefined;

  return (
    <MapContainer
      key={withCoords.map((item) => item._id).join("-")}
      center={center}
      bounds={bounds}
      boundsOptions={{ padding: [40, 40] }}
      zoom={12}
      style={{
        height: "450px",
        width: "100%",
        borderRadius: "14px"
      }}
      scrollWheelZoom={true}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />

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
