import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FilePlus2,
  PackageCheck,
  Sparkles,
  ShieldCheck,
  FolderKanban,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { fadeUpVariant, getStatusBadgeClass } from '../utils/constants';
import SkeletonCard from '../components/SkeletonCard';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState([]);
  const [matches, setMatches] = useState([]);
  const [claims, setClaims] = useState({ submitted: [], received: [] });
  const [recoveries, setRecoveries] = useState([]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [repRes, matchRes, claimRes, recRes] = await Promise.all([
          api.get('/items/my-reports'),
          api.get('/matches'),
          api.get('/claims'),
          api.get('/recoveries'),
        ]);
        setReports(repRes.data.data.items || []);
        setMatches(matchRes.data.data.matches || []);
        setClaims(claimRes.data.data || { submitted: [], received: [] });
        setRecoveries(recRes.data.data.recoveries || []);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const returnedCount = reports.filter((r) => r.status === 'returned').length +
    recoveries.filter((r) => r.status === 'Completed').length;

  const kpis = [
    {
      label: 'My Active Reports',
      value: reports.filter((r) => r.status !== 'returned').length,
      icon: FolderKanban,
      accent: 'text-deep-indigo dark:text-dark-primary bg-light-primary-container dark:bg-dark-primary-container',
      to: '/my-reports',
    },
    {
      label: 'Potential Matches',
      value: matches.length,
      icon: Sparkles,
      accent: 'text-soft-teal dark:text-dark-secondary bg-light-secondary-container dark:bg-dark-secondary-container',
      to: '/matches',
    },
    {
      label: 'Active Claims',
      value:
        claims.submitted.filter((c) => ['Pending', 'Under Review', 'Approved'].includes(c.status)).length +
        claims.received.filter((c) => ['Pending', 'Under Review', 'Approved'].includes(c.status)).length,
      icon: ShieldCheck,
      accent: 'text-light-warning dark:text-dark-warning bg-light-warning-container dark:bg-dark-warning-container',
      to: '/claims',
    },
    {
      label: 'Items Returned',
      value: returnedCount,
      icon: CheckCircle2,
      accent: 'text-light-success dark:text-dark-success bg-light-success-container dark:bg-dark-success-container',
      to: '/claims',
    },
  ];

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="space-y-8">
      {/* Personalized Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold">
            Welcome back, {user?.name || 'Member'}
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Here is your live activity across lost &amp; found reports, intelligent matches, and recoveries.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/report-lost"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-DEFAULT text-sm font-semibold bg-deep-indigo hover:bg-indigo-700 text-white transition-colors"
          >
            <FilePlus2 className="w-4 h-4" />
            Report Lost
          </Link>
          <Link
            to="/report-found"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-DEFAULT text-sm font-semibold bg-soft-teal hover:bg-teal-700 text-white transition-colors"
          >
            <PackageCheck className="w-4 h-4" />
            Report Found
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map(({ label, value, icon: Icon, accent, to }) => (
          <Link
            key={label}
            to={to}
            className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 hover:shadow-md transition-all flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {label}
              </p>
              <p className="font-headline text-3xl font-bold mt-1">{loading ? '—' : value}</p>
            </div>
            <div className={`w-11 h-11 rounded-md flex items-center justify-center ${accent}`}>
              <Icon className="w-5 h-5" />
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Matches & Recent Reports */}
      {loading ? (
        <div className="grid md:grid-cols-2 gap-6">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Top Potential Matches */}
          <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-headline text-lg font-semibold">Recent Potential Matches</h2>
              <Link
                to="/matches"
                className="text-xs font-semibold text-deep-indigo dark:text-dark-primary inline-flex items-center gap-1 hover:underline"
              >
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {matches.length === 0 ? (
              <div className="py-8 text-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No potential matches yet. Report a lost or found item to run the intelligent matching engine.
              </div>
            ) : (
              <div className="space-y-3">
                {matches.slice(0, 4).map((m) => (
                  <div
                    key={m._id}
                    className="p-3.5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">
                        {m.lostItem?.title} ↔ {m.foundItem?.title}
                      </p>
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate mt-0.5">
                        {m.foundItem?.area}, {m.foundItem?.city}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${getStatusBadgeClass(
                        m.classification
                      )}`}
                    >
                      {m.score}% • {m.classification}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Reports */}
          <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-headline text-lg font-semibold">Your Recent Reports</h2>
              <Link
                to="/my-reports"
                className="text-xs font-semibold text-deep-indigo dark:text-dark-primary inline-flex items-center gap-1 hover:underline"
              >
                Manage <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {reports.length === 0 ? (
              <div className="py-8 text-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                You haven&apos;t submitted any reports yet.
              </div>
            ) : (
              <div className="space-y-3">
                {reports.slice(0, 4).map((item) => (
                  <Link
                    key={item._id}
                    to={`/items/${item._id}`}
                    className="p-3.5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3 hover:border-deep-indigo transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{item.title}</p>
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                        {item.category} • {item.area}, {item.city}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${getStatusBadgeClass(
                          item.type
                        )}`}
                      >
                        {item.type}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${getStatusBadgeClass(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default CustomerDashboard;
