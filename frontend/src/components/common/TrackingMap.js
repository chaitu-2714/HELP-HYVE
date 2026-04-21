import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for leaflet default marker icons
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

const ProviderIcon = L.icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/3063/3063822.png',
  iconSize: [40, 40],
  iconAnchor: [20, 40]
});

const UserIcon = L.icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/64/64572.png',
  iconSize: [35, 35],
  iconAnchor: [17, 35]
});

const TrackingMap = ({ providerLoc, userLoc, status }) => {
  const center = providerLoc ? [providerLoc.lat, providerLoc.lng] : (userLoc ? [userLoc.lat, userLoc.lng] : [28.6139, 77.2090]);

  return (
    <div style={{ height: '400px', width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid #ddd' }}>
      <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        {userLoc && (
          <Marker position={[userLoc.lat, userLoc.lng]} icon={UserIcon}>
            <Popup>Your Location</Popup>
          </Marker>
        )}

        {providerLoc && (
          <Marker position={[providerLoc.lat, providerLoc.lng]} icon={ProviderIcon}>
            <Popup>Service Provider is here ({status})</Popup>
          </Marker>
        )}

        {userLoc && providerLoc && (
          <Polyline 
            positions={[[userLoc.lat, userLoc.lng], [providerLoc.lat, providerLoc.lng]]} 
            color="blue" 
            dashArray="10, 10"
          />
        )}
      </MapContainer>
    </div>
  );
};

export default TrackingMap;
