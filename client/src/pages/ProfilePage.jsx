import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Save, Lock } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { fadeUpVariant } from '../utils/constants';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    name: user?.name || '',
    city: user?.city || '',
    area: user?.area || '',
    bio: user?.bio || '',
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [saving, setSaving] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      updateUser(data.data.user);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setUpdatingPassword(true);
    try {
      await api.put('/auth/password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      toast.success('Password changed successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-headline text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
          <User className="w-6 h-6 text-deep-indigo dark:text-dark-primary" />
          Profile &amp; Security
        </h1>
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Manage your public display name, default neighborhood, and account password.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 space-y-4 glow-card"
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

      <form
        onSubmit={handlePasswordChange}
        className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 space-y-4"
      >
        <h2 className="font-headline text-base font-bold flex items-center gap-2">
          <Lock className="w-4 h-4 text-soft-teal" />
          Change Password
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Current Password</label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">New Password (min 6 chars)</label>
            <input
              type="password"
              required
              minLength={6}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={updatingPassword}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-DEFAULT text-sm font-semibold bg-soft-teal hover:bg-teal-700 text-white"
        >
          {updatingPassword ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </motion.div>
  );
};

export default ProfilePage;
