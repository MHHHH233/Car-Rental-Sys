/**
 * BouziCars — Agencies Page with Leaflet Map
 */
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Phone, ExternalLink } from 'lucide-react';
import { agencyService } from '../../services/api';
import { pageTransition, scrollReveal } from '../../animations/variants';
import { Skeleton } from '../../components/common';

/* Fix default Leaflet marker icon */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

export default function AgenciesPage() {
  const [agencies, setAgencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    agencyService.getAll().then(r => setAgencies(r.data.data || [])).finally(() => setLoading(false));
  }, []);

  const center = agencies.length > 0 ? [agencies[0].latitude, agencies[0].longitude] : [33.57, -7.59];

  return (
    <motion.div {...pageTransition} className="py-8">
      <div className="container-wide">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 text-foreground" >Our Agencies</h1>
          <p className="text-ghost" >Find a BouziCars location near you</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Map */}
          <div className="lg:col-span-2 card overflow-hidden" style={{ height: 500 }}>
            {loading ? <Skeleton className="w-full h-full" /> : (
              <MapContainer center={center} zoom={6} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='© OpenStreetMap' />
                {agencies.map(a => (
                  <Marker key={a.id} position={[a.latitude, a.longitude]} eventHandlers={{ click: () => setSelected(a) }}>
                    <Popup>
                      <div className="text-sm">
                        <p className="font-semibold">{a.city}</p>
                        <p className="text-neutral-500">{a.address}</p>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            )}
          </div>
          {/* Cards */}
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
            {loading ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32" />) :
              agencies.map(a => (
                <motion.div key={a.id} {...scrollReveal} className={`card p-5 cursor-pointer transition-all ${selected?.id === a.id ? 'ring-2 ring-primary-500' : ''}`} onClick={() => setSelected(a)}>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm text-foreground" >{a.city}</h3>
                      <p className="text-xs mt-1 text-ghost" >{a.address}</p>
                      {a.telephone && (
                        <p className="text-xs mt-1 flex items-center gap-1 text-ghost" >
                          <Phone className="w-3 h-3" /> {a.telephone}
                        </p>
                      )}
                      {a.googleMapLink && (
                        <a href={a.googleMapLink} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-500 mt-2 inline-flex items-center gap-1">
                          Get Directions <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            }
          </div>
        </div>
      </div>
    </motion.div>
  );
}
