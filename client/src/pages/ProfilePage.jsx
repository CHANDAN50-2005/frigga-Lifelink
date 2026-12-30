import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Save, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { fadeUpVariant } from '../utils/constants';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    city: user?.city || '',
    area: user?.area || '',
    bio: user?.bio || '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const { data } = await api.put('/auth/profile', form);
      updateUser(data.data.user);
      setSaved(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-headline text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
          <User className="w-6 h-6 text-deep-indigo dark:text-dark-primary" />
          Profile Settings
        </h1>
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Manage your public display name and default neighborhood.
        </p>
      </div>

      {saved && (
        <div className="p-3.5 rounded-DEFAULT bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          Profile updated successfully.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 space-y-4"
      >
        <div className="flex items-center justify-between pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <p className="text-sm font-semibold">{user?.email}</p>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant capitalize">
              Role: {user?.role}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container capitalize">
            {user?.role}
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">Full Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">City</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Area</label>
            <input
              type="text"
              value={form.area}
              onChange={(e) => setForm({ ...form, area: e.target.value })}
              className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5">Short Bio</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Optional note..."
            className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-DEFAULT text-sm font-semibold bg-deep-indigo hover:bg-indigo-700 text-white"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </motion.div>
  );
};

export default ProfilePage;
