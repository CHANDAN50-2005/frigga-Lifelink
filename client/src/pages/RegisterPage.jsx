import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, User, Mail, Lock, MapPin, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fadeUpVariant } from '../utils/constants';

const RegisterPage = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    city: '',
    area: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeUpVariant}
        className="w-full max-w-md rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 sm:p-8 shadow-md"
      >
        <div className="mb-6">
          <h1 className="font-headline text-2xl font-bold">Create your LifeLink account</h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Join the community to report lost belongings or help return found items.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-DEFAULT bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-outline dark:text-dark-outline" />
              <input
                type="text"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your full name"
                className="w-full pl-9 pr-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-outline dark:text-dark-outline" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Password (min 6 chars)</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-outline dark:text-dark-outline" />
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Create a strong password"
                className="w-full pl-9 pr-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5">City</label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-outline dark:text-dark-outline" />
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="e.g. Bengaluru"
                  className="w-full pl-9 pr-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Area</label>
              <input
                type="text"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
                placeholder="e.g. Indiranagar"
                className="w-full px-3 py-2.5 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant focus:outline-none focus:ring-2 focus:ring-deep-indigo"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-DEFAULT text-sm font-semibold bg-deep-indigo hover:bg-indigo-700 disabled:opacity-60 text-white transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-sm text-center text-light-on-surface-variant dark:text-dark-on-surface-variant mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-deep-indigo dark:text-dark-primary font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
