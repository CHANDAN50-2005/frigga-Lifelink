import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { fadeUpVariant, getStatusBadgeClass } from '../../utils/constants';

const AdminRecoveriesPage = () => {
  const [recoveries, setRecoveries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRecoveries = async () => {
      try {
        const { data } = await api.get('/admin/recoveries');
        setRecoveries(data.data.recoveries || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadRecoveries();
  }, []);

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold flex items-center gap-2">
          <RefreshCw className="w-6 h-6 text-soft-teal" />
          Recovery Activity
        </h1>
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Monitor two-sided handover confirmations and completed returns.
        </p>
      </div>

      <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-light-outline-variant dark:border-dark-outline-variant text-xs uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Finder</th>
              <th className="px-4 py-3">Owner</th>
              <th className="px-4 py-3">Confirmations</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs">
                  Loading recoveries...
                </td>
              </tr>
            ) : recoveries.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs">
                  No recovery handovers recorded yet.
                </td>
              </tr>
            ) : (
              recoveries.map((r) => (
                <tr key={r._id}>
                  <td className="px-4 py-3 font-semibold">{r.item?.title}</td>
                  <td className="px-4 py-3 text-xs">{r.finder?.name}</td>
                  <td className="px-4 py-3 text-xs">{r.owner?.name}</td>
                  <td className="px-4 py-3 text-xs">
                    Finder: {r.finderConfirmed ? '✓' : 'Pending'} • Owner: {r.ownerConfirmed ? '✓' : 'Pending'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusBadgeClass(r.status)}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default AdminRecoveriesPage;
