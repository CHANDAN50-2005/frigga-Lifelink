import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Upload,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Loader2,
  Crosshair,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import api, { resolveImageUrl } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ITEM_CATEGORIES, CITY_COORDS, fadeUpVariant } from '../utils/constants';

const ReportForm = ({ type = 'lost' }) => {
  const navigate = useNavigate();
  const toast = useToast();
  const isLost = type === 'lost';
  const [aiNote, setAiNote] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category: 'Electronics',
    description: '',
    color: '',
    brand: '',
    date: new Date().toISOString().slice(0, 10),
    city: '',
    area: '',
    addressLabel: '',
    lat: '',
    lng: '',
    verificationQuestion:
      'Describe a unique mark, sticker, serial detail, or hidden content inside/on this item.',
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [duplicates, setDuplicates] = useState([]);
  const [duplicateChecked, setDuplicateChecked] = useState(false);
  const [checkingDupes, setCheckingDupes] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Only JPEG, PNG, and WebP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must not exceed 5 MB.');
      return;
    }
    setError('');
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Round to ~2 decimal places for approximate privacy-safe coordinates
        const approxLat = Math.round(pos.coords.latitude * 100) / 100;
        const approxLng = Math.round(pos.coords.longitude * 100) / 100;
        setForm((prev) => ({
          ...prev,
          lat: String(approxLat),
          lng: String(approxLng),
        }));
      },
      () => {
        setError('Unable to access browser location. You can still enter City and Area.');
      }
    );
  };

  const handleCheckDuplicates = async () => {
    setError('');
    if (!form.title || !form.city || !form.area) {
      setError('Please fill in Item Name, City, and Area before checking duplicates.');
      return;
    }
    setCheckingDupes(true);
    try {
      const { data } = await api.post('/items/check-duplicates', {
        type,
        ...form,
      });
      setDuplicates(data.data.duplicates || []);
      setDuplicateChecked(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to check duplicates.');
    } finally {
      setCheckingDupes(false);
    }
  };

  const handleAiAssist = async () => {
    if (!aiNote || aiNote.trim().length < 5) {
      toast.error('Enter a brief note (at least 5 characters) for AI Assist.');
      return;
    }
    setAiLoading(true);
    try {
      const { data } = await api.post('/ai/assist-report', { text: aiNote, type });
      const s = data.data.suggestion;
      setForm((prev) => ({
        ...prev,
        title: s.title || prev.title,
        category: s.category || prev.category,
        color: s.color || prev.color,
        brand: s.brand || prev.brand,
        description: s.description || prev.description,
        verificationQuestion: s.verificationQuestion || prev.verificationQuestion,
      }));
      toast.success('AI auto-filled your report attributes!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI Assist failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Run pre-submission duplicate check once if not yet checked
    if (!duplicateChecked) {
      setCheckingDupes(true);
      try {
        const { data } = await api.post('/items/check-duplicates', { type, ...form });
        const foundDupes = data.data.duplicates || [];
        setDuplicates(foundDupes);
        setDuplicateChecked(true);
        if (foundDupes.length > 0) {
          setCheckingDupes(false);
          return; // Pause and show similar reports first
        }
      } catch {
        // Proceed if duplicate check fails
      } finally {
        setCheckingDupes(false);
      }
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('type', type);
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null) fd.append(k, v);
      });

      // Fallback approximate coords from known city if user didn't supply lat/lng
      if (!form.lat && !form.lng) {
        const cityCoords = CITY_COORDS[form.city.trim().toLowerCase()];
        if (cityCoords) {
          fd.set('lat', String(cityCoords[0]));
          fd.set('lng', String(cityCoords[1]));
        }
      }

      if (imageFile) {
        fd.append('image', imageFile);
      }

      const { data } = await api.post('/items', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const matchesCount = data.data.matchesFound || 0;
      if (matchesCount > 0) {
        toast.success(`Report submitted! Found ${matchesCount} potential match(es).`);
        navigate('/matches');
      } else {
        toast.success(`${isLost ? 'Lost' : 'Found'} item reported successfully!`);
        navigate('/my-reports');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="max-w-3xl mx-auto space-y-6">
      <div>
        <span
          className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${
            isLost
              ? 'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container'
              : 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container'
          }`}
        >
          {isLost ? 'Lost Item Report' : 'Found Item Report'}
        </span>
        <h1 className="font-headline text-2xl sm:text-3xl font-bold">
          {isLost ? 'Report a Lost Belonging' : 'Report a Found Belonging'}
        </h1>
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Provide accurate attributes so our intelligent matching engine can find potential matches.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-DEFAULT bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* AI Smart Report Assistant */}
      <div className="rounded-xl bg-gradient-to-r from-deep-indigo/10 via-soft-teal/10 to-deep-indigo/5 border border-deep-indigo/25 dark:border-dark-primary/30 p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-deep-indigo dark:text-dark-primary">
          <Sparkles className="w-4 h-4" />
          <span>AI Smart Report Assistant</span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={aiNote}
            onChange={(e) => setAiNote(e.target.value)}
            placeholder={
              isLost
                ? 'e.g. Lost my matte black Sony headphones in a gray case near Indiranagar metro'
                : 'e.g. Found a brown Fossil leather wallet near Koramangala coffee shop'
            }
            className="flex-1 px-3 py-2 rounded-DEFAULT text-sm bg-light-surface-container-lowest dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
          />
          <button
            type="button"
            onClick={handleAiAssist}
            disabled={aiLoading}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-DEFAULT text-xs font-semibold bg-deep-indigo hover:bg-indigo-700 disabled:opacity-60 text-white shrink-0"
          >
            {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {aiLoading ? 'Analyzing...' : 'Auto-Fill with AI'}
          </button>
        </div>
      </div>

      {duplicates.length > 0 && (
        <div className="p-4 rounded-lg bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container border border-amber-accent/40 space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-headline font-semibold text-sm">
                Similar {isLost ? 'Lost' : 'Found'} Reports Already Exist
              </h3>
              <p className="text-xs opacity-90 mt-0.5">
                Please review these existing reports to avoid duplicates. If yours is different, click Submit again to confirm.
              </p>
            </div>
          </div>
          <div className="space-y-2">
            {duplicates.map((d) => (
              <div
                key={d._id}
                className="p-2.5 rounded-md bg-white/70 dark:bg-black/30 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {d.imageUrl && (
                    <img
                      src={resolveImageUrl(d.imageUrl)}
                      alt={d.title}
                      className="w-9 h-9 rounded object-cover shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{d.title}</p>
                    <p className="opacity-80">
                      {d.area}, {d.city} • {d.similarityScore}% similar
                    </p>
                  </div>
                </div>
                <Link
                  to={`/items/${d._id}`}
                  className="inline-flex items-center gap-1 font-semibold underline shrink-0"
                >
                  Inspect <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 space-y-5 shadow-sm"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Item Name *</label>
            <input
              type="text"
              required
              minLength={2}
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                setDuplicateChecked(false);
              }}
              placeholder="e.g. Sony WH-1000XM5 Headphones"
              className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Category *</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
            >
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Color *</label>
            <input
              type="text"
              required
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
              placeholder="e.g. Matte Black"
              className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Brand (Optional)</label>
            <input
              type="text"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              placeholder="e.g. Sony, Apple, Fossil"
              className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Date {isLost ? 'Lost' : 'Found'} *
            </label>
            <input
              type="date"
              required
              max={new Date().toISOString().slice(0, 10)}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">Description *</label>
          <textarea
            required
            minLength={10}
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe distinguishing features, case, condition, or where it was last seen..."
            className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">City *</label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="e.g. Bengaluru"
              className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Area / Neighborhood *</label>
            <input
              type="text"
              required
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
              placeholder="e.g. Indiranagar 100ft Road"
              className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
            />
          </div>
        </div>

        <div className="p-3.5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <MapPin className="w-4 h-4 text-soft-teal dark:text-dark-secondary" />
              <span>Approximate Map Coordinates (Privacy-Safe)</span>
            </div>
            <button
              type="button"
              onClick={handleUseLocation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-DEFAULT text-xs font-semibold bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container hover:opacity-90"
            >
              <Crosshair className="w-3.5 h-3.5" />
              Use Approximate Location
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              step="any"
              value={form.lat}
              onChange={(e) => setForm({ ...form, lat: e.target.value })}
              placeholder="Latitude (optional)"
              className="w-full px-3 py-2 rounded-DEFAULT text-xs bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
            />
            <input
              type="number"
              step="any"
              value={form.lng}
              onChange={(e) => setForm({ ...form, lng: e.target.value })}
              placeholder="Longitude (optional)"
              className="w-full px-3 py-2 rounded-DEFAULT text-xs bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant"
            />
          </div>
        </div>

        {!isLost && (
          <div>
            <label className="block text-xs font-semibold mb-1.5">
              Ownership Verification Question (Asked to Claimants)
            </label>
            <input
              type="text"
              value={form.verificationQuestion}
              onChange={(e) => setForm({ ...form, verificationQuestion: e.target.value })}
              placeholder="e.g. What wallpaper, sticker, or initials are on this item?"
              className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold mb-1.5">
            Item Photograph (JPEG, PNG, WebP — max 5 MB)
          </label>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-DEFAULT text-xs font-semibold border border-dashed border-light-outline dark:border-dark-outline hover:border-deep-indigo transition-colors">
              <Upload className="w-4 h-4" />
              <span>{imageFile ? 'Change Image' : 'Upload Photo'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageChange} className="hidden" />
            </label>
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Preview"
                className="w-24 h-24 rounded-md object-cover border border-light-outline-variant dark:border-dark-outline-variant"
              />
            )}
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={handleCheckDuplicates}
            disabled={checkingDupes}
            className="px-4 py-2.5 rounded-DEFAULT text-xs font-semibold border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            {checkingDupes ? 'Checking...' : 'Check Similar Reports'}
          </button>

          <button
            type="submit"
            disabled={submitting || checkingDupes}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-DEFAULT text-sm font-semibold bg-deep-indigo hover:bg-indigo-700 disabled:opacity-60 text-white transition-colors"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            {submitting
              ? 'Submitting...'
              : duplicateChecked && duplicates.length > 0
              ? 'Confirm & Submit Report'
              : `Submit ${isLost ? 'Lost' : 'Found'} Report`}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default ReportForm;
