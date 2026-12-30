import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import { fadeUpVariant, getStatusBadgeClass } from '../../utils/constants';

const AdminClaimsPage = () => {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadClaims = async () => {
      try {
        const { data } = await api.get('/admin/claims');
        setClaims(data.data.claims || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadClaims();
  }, []);

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-soft-teal" />
          Claim Reviews
        </h1>
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Audit all ownership claim workflows across the platform.
        </p>
      </div>

      <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-light-outline-variant dark:border-dark-outline-variant text-xs uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Claimant</th>
              <th className="px-4 py-3">Finder</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs">
                  Loading claims...
                </td>
              </tr>
            ) : claims.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs">
                  No claims recorded yet.
                </td>
              </tr>
            ) : (
              claims.map((c) => (
                <tr key={c._id}>
                  <td className="px-4 py-3 font-semibold">{c.item?.title || 'Deleted Item'}</td>
                  <td className="px-4 py-3 text-xs">{c.claimant?.name}</td>
                  <td className="px-4 py-3 text-xs">{c.finder?.name}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusBadgeClass(c.status)}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default AdminClaimsPage;
