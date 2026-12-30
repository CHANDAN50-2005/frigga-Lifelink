import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Edit3, Trash2, FilePlus2, X, Check } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { ITEM_CATEGORIES, fadeUpVariant } from '../utils/constants';
import ItemCard from '../components/ItemCard';
import SkeletonCard from '../components/SkeletonCard';

const MyReportsPage = () => {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadReports = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/items/my-reports');
      setItems(data.data.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      await api.delete(`/items/${deletingId}`);
      setItems((prev) => prev.filter((i) => i._id !== deletingId));
      toast.success('Report deleted.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete report.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put(`/items/${editing._id}`, {
        title: editing.title,
        category: editing.category,
        color: editing.color,
        brand: editing.brand,
        city: editing.city,
        area: editing.area,
        description: editing.description,
      });
      setItems((prev) => prev.map((i) => (i._id === editing._id ? data.data.item : i)));
      setEditing(null);
      toast.success('Report updated.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update report.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl sm:text-3xl font-bold">My Reports</h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            View, update, or remove your lost and found item reports.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/report-lost"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT text-xs font-semibold bg-deep-indigo text-white"
          >
            <FilePlus2 className="w-4 h-4" />
            Report Lost
          </Link>
          <Link
            to="/report-found"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT text-xs font-semibold bg-soft-teal text-white"
          >
            <FilePlus2 className="w-4 h-4" />
            Report Found
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <SkeletonCard key={n} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-12 text-center">
          <p className="font-headline text-lg font-semibold">No reports submitted yet</p>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Start by reporting a lost or found belonging.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <ItemCard
              key={item._id}
              item={item}
              actionSlot={
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditing({ ...item })}
                    title="Edit report"
                    className="p-2 rounded-DEFAULT border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingId(item._id)}
                    title="Delete report"
                    className="p-2 rounded-DEFAULT border border-light-outline-variant dark:border-dark-outline-variant text-light-error dark:text-dark-error hover:bg-light-error-container dark:hover:bg-dark-error-container"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              }
            />
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold">Edit Report</h2>
              <button type="button" onClick={() => setEditing(null)} className="p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Item Name</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <select
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    {ITEM_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Color</label>
                  <input
                    type="text"
                    required
                    value={editing.color}
                    onChange={(e) => setEditing({ ...editing, color: e.target.value })}
                    className="w-full px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={editing.city}
                    onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                    className="w-full px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Area</label>
                  <input
                    type="text"
                    required
                    value={editing.area}
                    onChange={(e) => setEditing({ ...editing, area: e.target.value })}
                    className="w-full px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-DEFAULT text-xs font-semibold border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT text-xs font-semibold bg-deep-indigo text-white"
                >
                  <Check className="w-3.5 h-3.5" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-xl space-y-4">
            <h2 className="font-headline text-lg font-bold">Delete Report?</h2>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              This action permanently removes this report and its associated matches.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 rounded-DEFAULT text-xs font-semibold border border-light-outline-variant dark:border-dark-outline-variant"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-DEFAULT text-xs font-semibold bg-light-error text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default MyReportsPage;
