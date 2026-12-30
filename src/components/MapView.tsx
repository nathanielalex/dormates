"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { formatCurrency, formatRentPeriod } from "@/lib/currency";

export type DormListing = {
  id: string;
  title: string;
  price: number;
  currency?: string;
  rentPeriod?: string;
  coordinates: [number, number];
};

// Fix for default icon issue with Webpack
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: () => void })
  ._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

const defaultIcon = new L.Icon.Default();

const highlightedIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface MapViewProps {
  listings: DormListing[];
  hoveredListingId: string | null;
}

const MapView = ({ listings, hoveredListingId }: MapViewProps) => {
  const position: [number, number] = [-6.223166299619275, 106.6490108387047];

  return (
    <MapContainer
      center={position}
      zoom={17}
      scrollWheelZoom={false}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {listings.map((listing) => (
        <Marker
          key={listing.id}
          position={listing.coordinates}
          icon={
            hoveredListingId === listing.id ? highlightedIcon : defaultIcon
          }
        >
          <Popup>
            <b>{listing.title}</b>
            <br />
            {formatCurrency(listing.price, listing.currency)}/
            {formatRentPeriod(listing.rentPeriod)}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
};

export default MapView;
