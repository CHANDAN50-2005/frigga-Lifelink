import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Map as MapIcon, LayoutGrid, SlidersHorizontal, Crosshair } from 'lucide-react';
import api from '../services/api';
import { ITEM_CATEGORIES, fadeUpVariant } from '../utils/constants';
import ItemCard from '../components/ItemCard';
import SkeletonCard from '../components/SkeletonCard';
import LocationMap from '../components/LocationMap';

const ExploreItemsPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'map'
  const [filters, setFilters] = useState({
    type: 'found',
    search: '',
    category: 'All',
    city: '',
    area: '',
    dateFrom: '',
    dateTo: '',
    radiusKm: '',
    lat: '',
    lng: '',
  });

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== '' && v !== null) params[k] = v;
      });
      const { data } = await api.get('/items', { params });
      setItems(data.data.items || []);
    } catch (err) {
      console.error('Explore fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setFilters((prev) => ({
        ...prev,
        lat: String(Math.round(pos.coords.latitude * 100) / 100),
        lng: String(Math.round(pos.coords.longitude * 100) / 100),
        radiusKm: prev.radiusKm || '25',
      }));
    });
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold">Explore Reported Items</h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Discover nearby found belongings with approximate privacy-safe locations.
          </p>
        </div>

        <div className="inline-flex rounded-md p-1 bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant self-start">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold ${
              viewMode === 'grid'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-deep-indigo dark:text-dark-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Grid
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-semibold ${
              viewMode === 'map'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-deep-indigo dark:text-dark-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            Map
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Filter &amp; Location Discovery</span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-outline dark:text-dark-outline" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search item name, brand, color..."
              className="w-full pl-9 pr-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
            />
          </div>

          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <option value="found">Found Items</option>
            <option value="lost">Lost Items</option>
            <option value="all">All Reports</option>
          </select>

          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <option value="All">All Categories</option>
            {ITEM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={filters.city}
            onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            placeholder="City (e.g. Bengaluru)"
            className="px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
          />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            value={filters.area}
            onChange={(e) => setFilters({ ...filters, area: e.target.value })}
            placeholder="Area / Neighborhood"
            className="px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
          />
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
            className="px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
          />
          <input
            type="date"
            value={filters.dateTo}
            onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
            className="px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
          />
          <select
            value={filters.radiusKm}
            onChange={(e) => setFilters({ ...filters, radiusKm: e.target.value })}
            className="px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
          >
            <option value="">Any Distance</option>
            <option value="5">Within 5 km</option>
            <option value="15">Within 15 km</option>
            <option value="30">Within 30 km</option>
          </select>
          <button
            type="button"
            onClick={handleUseMyLocation}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-DEFAULT text-xs font-semibold bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container"
          >
            <Crosshair className="w-3.5 h-3.5" />
            Near Me
          </button>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <SkeletonCard key={n} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-12 text-center">
          <p className="font-headline text-lg font-semibold">No matching items found</p>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Try broadening your city, category, or date filters.
          </p>
        </div>
      ) : viewMode === 'map' ? (
        <LocationMap items={items} height="480px" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <ItemCard key={item._id} item={item} />
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default ExploreItemsPage;
