import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { PackageSearch, Trash2, RotateCcw, FlagOff } from 'lucide-react';
import api from '../../services/api';
import { fadeUpVariant, getStatusBadgeClass } from '../../utils/constants';

const AdminItemsPage = () => {
  const [items, setItems] = useState([]);
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadItems = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/items', { params: { flaggedOnly } });
      setItems(data.data.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, [flaggedOnly]);

  const handleModerate = async (id, action) => {
    try {
      const { data } = await api.patch(`/admin/items/${id}/moderate`, { action });
      setItems((prev) => prev.map((i) => (i._id === id ? data.data.item : i)));
    } catch (err) {
      alert(err.response?.data?.message || 'Moderation failed.');
    }
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl font-bold flex items-center gap-2">
            <PackageSearch className="w-6 h-6 text-soft-teal" />
            Item Moderation
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Review flagged listings and remove inappropriate reports.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={flaggedOnly}
            onChange={(e) => setFlaggedOnly(e.target.checked)}
            className="rounded border-light-outline-variant"
          />
          Show Flagged Only
        </label>
      </div>

      <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-light-outline-variant dark:border-dark-outline-variant text-xs uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Reporter</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Flag</th>
              <th className="px-4 py-3 text-right">Moderation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-xs">
                  Loading reports...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-xs">
                  No items match this filter.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item._id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.category} • {item.city}
                    </p>
                  </td>
                  <td className="px-4 py-3 capitalize text-xs font-semibold">{item.type}</td>
                  <td className="px-4 py-3 text-xs">{item.reporter?.name}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${getStatusBadgeClass(item.status)}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {item.isFlagged ? (
                      <span className="text-light-error dark:text-dark-error font-semibold">
                        Flagged: {item.flagReason}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5">
                    {item.isFlagged && (
                      <button
                        type="button"
                        onClick={() => handleModerate(item._id, 'clear_flag')}
                        title="Clear flag"
                        className="p-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant"
                      >
                        <FlagOff className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {item.status !== 'removed' ? (
                      <button
                        type="button"
                        onClick={() => handleModerate(item._id, 'remove')}
                        title="Remove listing"
                        className="p-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-error"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleModerate(item._id, 'restore')}
                        title="Restore listing"
                        className="p-1.5 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-success"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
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

export default AdminItemsPage;
