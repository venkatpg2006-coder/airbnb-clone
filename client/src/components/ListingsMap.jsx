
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
  iconAnchor: [12, 41]
});

export default function ListingsMap({ listings }) {
  const withCoords = listings.filter(
    (listing) =>
      Number.isFinite(Number(listing.lat)) &&
      Number.isFinite(Number(listing.lng)) &&
      listing.lat !== null &&
      listing.lng !== null
  );

  const center = withCoords.length
    ? [Number(withCoords[0].lat), Number(withCoords[0].lng)]
    : [20.5937, 78.9629];

  return (
    <MapContainer
      center={center}
      zoom={5}
      style={{ height: "400px", width: "100%" }}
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
            <strong>{listing.title}</strong>
            <br />
            ₹{listing.price} / night
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
