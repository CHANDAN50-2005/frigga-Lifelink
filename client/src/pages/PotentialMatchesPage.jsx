import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Search,
  RefreshCw,
  MapPin,
  Calendar,
  ArrowUpRight,
  ShieldCheck,
  X,
  Package,
} from 'lucide-react';
import api, { resolveImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { fadeUpVariant, getStatusBadgeClass } from '../utils/constants';
import SkeletonCard from '../components/SkeletonCard';

const PotentialMatchesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [search, setSearch] = useState('');
  const [classification, setClassification] = useState('All');
  const [sort, setSort] = useState('score_desc');

  const fetchMatches = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/matches', {
        params: { search, classification, sort },
      });
      setMatches(data.data.matches || []);
    } catch (err) {
      console.error('Match fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [search, classification, sort]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  const handleRecalculate = async () => {
    setRecalculating(true);
    try {
      await api.post('/matches/recalculate');
      await fetchMatches();
    } catch (err) {
      console.error(err);
    } finally {
      setRecalculating(false);
    }
  };

  const handleDismiss = async (id) => {
    try {
      await api.post(`/matches/${id}/dismiss`);
      setMatches((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-deep-indigo dark:text-dark-primary" />
            Potential Matches Dashboard
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Weighted similarity matches (40%+) across Category, Name, Color, Location, Date, and Description. Similarity scores never establish ownership automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRecalculate}
          disabled={recalculating}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-DEFAULT text-xs font-semibold bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant hover:border-deep-indigo self-start"
        >
          <RefreshCw className={`w-4 h-4 ${recalculating ? 'animate-spin' : ''}`} />
          {recalculating ? 'Scanning...' : 'Re-scan Matches'}
        </button>
      </div>

      {/* Search, Filter & Sort */}
      <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-4 grid sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-outline dark:text-dark-outline" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search matched items or cities..."
            className="w-full pl-9 pr-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
          />
        </div>

        <select
          value={classification}
          onChange={(e) => setClassification(e.target.value)}
          className="px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
        >
          <option value="All">All Match Tiers (40%+)</option>
          <option value="Strong Match">Strong Match (85–100%)</option>
          <option value="Possible Match">Possible Match (65–84%)</option>
          <option value="Weak Match">Weak Match (40–64%)</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
        >
          <option value="score_desc">Highest Similarity First</option>
          <option value="score_asc">Lowest Similarity First</option>
          <option value="newest">Most Recent</option>
        </select>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-6">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : matches.length === 0 ? (
        <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-12 text-center">
          <Sparkles className="w-10 h-10 mx-auto text-deep-indigo dark:text-dark-primary opacity-60 mb-3" />
          <p className="font-headline text-lg font-semibold">No potential matches right now</p>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            When a lost and found report score 40% or higher, they will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {matches.map((match) => {
            const isUserLostReporter =
              String(match.lostItem?.reporter?._id || match.lostItem?.reporter) === String(user?._id);
            const targetItem = isUserLostReporter ? match.foundItem : match.lostItem;
            const imgSrc = resolveImageUrl(targetItem?.imageUrl);

            return (
              <div
                key={match._id}
                className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 shadow-sm flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-16 h-16 rounded-md overflow-hidden bg-light-surface-container dark:bg-dark-surface-container shrink-0 flex items-center justify-center">
                      {imgSrc ? (
                        <img src={imgSrc} alt={targetItem?.title} className="w-full h-full object-cover" />
                      ) : (
                        <Package className="w-6 h-6 opacity-50" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {isUserLostReporter ? 'Found Item Candidate' : 'Lost Item Candidate'}
                      </span>
                      <h3 className="font-headline text-base font-bold truncate">{targetItem?.title}</h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-soft-teal" />
                          {targetItem?.area}, {targetItem?.city}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-deep-indigo" />
                          {new Date(targetItem?.date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusBadgeClass(
                        match.classification
                      )}`}
                    >
                      {match.score}% • {match.classification}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDismiss(match._id)}
                      title="Dismiss match"
                      className="p-1.5 rounded-sm text-light-outline hover:text-light-error"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Explanations & 6-Factor Breakdown */}
                <div className="p-3.5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant space-y-3">
                  <p className="text-xs font-semibold">
                    Compared against your {isUserLostReporter ? 'lost' : 'found'} report:{' '}
                    <span className="text-deep-indigo dark:text-dark-primary">
                      {isUserLostReporter ? match.lostItem?.title : match.foundItem?.title}
                    </span>
                  </p>

                  {match.breakdown && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                      {[
                        { label: 'Category', val: match.breakdown.category, max: 25 },
                        { label: 'Item Name', val: match.breakdown.itemName, max: 20 },
                        { label: 'Location', val: match.breakdown.locationProximity, max: 20 },
                        { label: 'Color', val: match.breakdown.color, max: 15 },
                        { label: 'Date', val: match.breakdown.dateProximity, max: 10 },
                        { label: 'Description', val: match.breakdown.descriptionSimilarity, max: 10 },
                      ].map((b) => (
                        <div key={b.label} className="space-y-1">
                          <div className="flex justify-between text-[10px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            <span>{b.label}</span>
                            <span>
                              {b.val ?? 0}/{b.max}%
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-deep-indigo to-soft-teal"
                              style={{ width: `${Math.min(100, ((b.val ?? 0) / b.max) * 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {match.matchedAttributes?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {match.matchedAttributes.map((attr) => (
                        <span
                          key={attr}
                          className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container"
                        >
                          ✓ {attr}
                        </span>
                      ))}
                    </div>
                  )}
                  {match.differences?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {match.differences.map((diff) => (
                        <span
                          key={diff}
                          className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        >
                          • {diff}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  <Link
                    to={`/items/${targetItem?._id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-DEFAULT text-xs font-semibold border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                  >
                    View Details
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                  {targetItem?.type === 'found' && (
                    <button
                      type="button"
                      onClick={() => navigate(`/items/${targetItem._id}`)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-DEFAULT text-xs font-semibold bg-deep-indigo hover:bg-indigo-700 text-white"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Submit Claim
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default PotentialMatchesPage;
