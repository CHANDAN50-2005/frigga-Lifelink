import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Package, Sparkles, ShieldCheck, CheckCircle2, Flag } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api from '../../services/api';
import { fadeUpVariant } from '../../utils/constants';

const CHART_COLORS = ['#4F46E5', '#0D9488', '#10B981', '#F59E0B', '#E11D48', '#6366F1'];

const AdminOverviewPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const res = await api.get('/admin/analytics');
        setData(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, []);

  if (loading) {
    return <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Loading analytics...</p>;
  }

  const stats = data?.stats || {};

  const kpis = [
    { label: 'Total Users', value: stats.totalUsers ?? 0, sub: `${stats.activeUsers ?? 0} active`, icon: Users },
    { label: 'Active Listings', value: stats.totalItems ?? 0, sub: `${stats.lostItems ?? 0} lost • ${stats.foundItems ?? 0} found`, icon: Package },
    { label: 'AI Matches Generated', value: stats.totalMatches ?? 0, sub: `${stats.pendingClaims ?? 0} pending claims`, icon: Sparkles },
    { label: 'Completed Recoveries', value: stats.completedRecoveries ?? 0, sub: `${stats.recoveryRate ?? 0}% recovery rate`, icon: CheckCircle2 },
    { label: 'Flagged Reports', value: stats.flaggedItems ?? 0, sub: 'Needs review', icon: Flag },
    { label: 'Total Claims', value: stats.totalClaims ?? 0, sub: 'Across all items', icon: ShieldCheck },
  ];

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="space-y-6">
      <div>
        <h1 className="font-headline text-2xl sm:text-3xl font-bold">Platform Analytics Overview</h1>
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Live statistics aggregated directly from MongoDB.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpis.map(({ label, value, sub, icon: Icon }) => (
          <div
            key={label}
            className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {label}
              </p>
              <p className="font-headline text-3xl font-bold mt-1">{value}</p>
              <p className="text-xs text-light-outline dark:text-dark-outline mt-1">{sub}</p>
            </div>
            <div className="w-11 h-11 rounded-md bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container flex items-center justify-center">
              <Icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* 7-Day Activity */}
        <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5">
          <h2 className="font-headline text-base font-bold mb-4">7-Day Reporting Activity</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.activityTimeline || []}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="lost" name="Lost" fill="#4F46E5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="found" name="Found" fill="#0D9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5">
          <h2 className="font-headline text-base font-bold mb-4">Reports by Category</h2>
          {(data?.categoryBreakdown || []).length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No category data yet.
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.categoryBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label
                  >
                    {data.categoryBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default AdminOverviewPage;
