import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, ShieldBan, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { fadeUpVariant } from '../../utils/constants';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.data.users || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleToggle = async (id) => {
    try {
      const { data } = await api.patch(`/admin/users/${id}/toggle`);
      setUsers((prev) => prev.map((u) => (u._id === id ? data.data.user : u)));
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed.');
    }
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold flex items-center gap-2">
          <Users className="w-6 h-6 text-soft-teal" />
          User Management
        </h1>
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Monitor registered accounts and manage access status.
        </p>
      </div>

      <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-light-outline-variant dark:border-dark-outline-variant text-xs uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-xs">
                  Loading users...
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3 font-semibold">{u.name}</td>
                  <td className="px-4 py-3 text-xs">{u.email}</td>
                  <td className="px-4 py-3 capitalize text-xs font-semibold">{u.role}</td>
                  <td className="px-4 py-3 text-xs">{u.city || '—'}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        u.isActive
                          ? 'bg-light-success-container text-light-on-success-container dark:bg-dark-success-container dark:text-dark-on-success-container'
                          : 'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => handleToggle(u._id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-DEFAULT text-xs font-semibold border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                      >
                        {u.isActive ? (
                          <>
                            <ShieldBan className="w-3.5 h-3.5 text-light-error" /> Suspend
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-light-success" /> Activate
                          </>
                        )}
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

export default AdminUsersPage;
