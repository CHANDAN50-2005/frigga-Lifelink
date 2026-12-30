import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { CITY_COORDS } from '../utils/constants';

const LocationMap = ({ items = [], center = [12.9716, 77.5946], height = '380px' }) => {
  const markers = items
    .map((item) => {
      let lat = item.approximateLocation?.lat;
      let lng = item.approximateLocation?.lng;
      if (typeof lat !== 'number' || typeof lng !== 'number') {
        const fallback = CITY_COORDS[(item.city || '').toLowerCase()];
        if (fallback) {
          // Slight deterministic offset for privacy & avoiding exact overlap
          const hash = item._id ? item._id.charCodeAt(item._id.length - 1) : 5;
          lat = fallback[0] + ((hash % 7) - 3) * 0.008;
          lng = fallback[1] + ((hash % 5) - 2) * 0.008;
        }
      }
      if (typeof lat !== 'number' || typeof lng !== 'number') return null;
      return { ...item, lat, lng };
    })
    .filter(Boolean);

  const mapCenter = markers.length > 0 ? [markers[0].lat, markers[0].lng] : center;

  return (
    <div
      style={{ height }}
      className="w-full rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant"
    >
      <MapContainer center={mapCenter} zoom={12} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {markers.map((m) => (
          <CircleMarker
            key={m._id}
            center={[m.lat, m.lng]}
            radius={11}
            pathOptions={{
              color: m.type === 'found' ? '#0D9488' : '#4F46E5',
              fillColor: m.type === 'found' ? '#0D9488' : '#4F46E5',
              fillOpacity: 0.55,
            }}
          >
            <Popup>
              <div className="text-xs space-y-1">
                <p className="font-bold text-slate-900">{m.title}</p>
                <p className="text-slate-600">
                  Approx: {m.area}, {m.city}
                </p>
                <Link
                  to={`/items/${m._id}`}
                  className="inline-block text-indigo-600 font-semibold underline"
                >
                  View Item
                </Link>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
};

export default LocationMap;
