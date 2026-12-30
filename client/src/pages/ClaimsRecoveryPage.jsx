import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, CheckCircle2, XCircle, Clock, Handshake, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { fadeUpVariant, getStatusBadgeClass } from '../utils/constants';

const ClaimsRecoveryPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('received'); // 'received' | 'submitted' | 'recoveries'
  const [claims, setClaims] = useState({ received: [], submitted: [] });
  const [recoveries, setRecoveries] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [claimRes, recRes] = await Promise.all([api.get('/claims'), api.get('/recoveries')]);
      setClaims(claimRes.data.data || { received: [], submitted: [] });
      setRecoveries(recRes.data.data.recoveries || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleUpdateClaimStatus = async (claimId, status) => {
    try {
      await api.patch(`/claims/${claimId}/status`, { status });
      toast.success(`Claim marked as ${status}.`);
      await loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update claim.');
    }
  };

  const handleConfirmRecovery = async (recoveryId) => {
    try {
      await api.patch(`/recoveries/${recoveryId}/confirm`, {});
      toast.success('Recovery handover confirmation recorded!');
      await loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to confirm recovery.');
    }
  };

  const tabs = [
    { key: 'received', label: `Claims to Review (${claims.received.length})` },
    { key: 'submitted', label: `My Submitted Claims (${claims.submitted.length})` },
    { key: 'recoveries', label: `Two-Sided Recoveries (${recoveries.length})` },
  ];

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="space-y-6">
      <div>
        <h1 className="font-headline text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-deep-indigo dark:text-dark-primary" />
          Ownership Claims &amp; Recovery
        </h1>
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Review private ownership verifications and complete two-sided item handovers.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-DEFAULT text-xs font-semibold transition-colors ${
              tab === t.key
                ? 'bg-deep-indigo text-white'
                : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Loading...</p>
      ) : tab === 'received' ? (
        claims.received.length === 0 ? (
          <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-10 text-center text-sm">
            No claims received on your found items yet.
          </div>
        ) : (
          <div className="space-y-4">
            {claims.received.map((c) => (
              <div
                key={c._id}
                className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-headline font-bold text-base">{c.item?.title}</h3>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Claimant: <span className="font-semibold">{c.claimant?.name}</span> •{' '}
                      {new Date(c.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusBadgeClass(c.status)}`}>
                    {c.status}
                  </span>
                </div>

                <div className="p-3.5 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-deep-indigo dark:text-dark-primary">
                      Private Verification Answer:
                    </p>
                    {c.aiHint && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
                        <Sparkles className="w-3 h-3" />
                        AI Hint: {c.aiHint.level}
                      </span>
                    )}
                  </div>
                  <p>{c.verificationAnswer}</p>
                  {c.proofDetails && (
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant pt-1">
                      Proof: {c.proofDetails}
                    </p>
                  )}
                </div>

                {['Pending', 'Under Review'].includes(c.status) && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {c.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => handleUpdateClaimStatus(c._id, 'Under Review')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT text-xs font-semibold border border-light-outline-variant dark:border-dark-outline-variant"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        Mark Under Review
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleUpdateClaimStatus(c._id, 'Approved')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT text-xs font-semibold bg-light-success text-white"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve &amp; Initiate Handover
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateClaimStatus(c._id, 'Rejected')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT text-xs font-semibold bg-light-error text-white"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject Claim
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      ) : tab === 'submitted' ? (
        claims.submitted.length === 0 ? (
          <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-10 text-center text-sm">
            You haven&apos;t submitted any ownership claims yet.
          </div>
        ) : (
          <div className="space-y-4">
            {claims.submitted.map((c) => (
              <div
                key={c._id}
                className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-headline font-bold text-base">{c.item?.title}</h3>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Finder: {c.finder?.name} • {c.item?.area}, {c.item?.city}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusBadgeClass(c.status)}`}>
                    {c.status}
                  </span>
                </div>
                {c.reviewerNotes && (
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Finder note: {c.reviewerNotes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )
      ) : recoveries.length === 0 ? (
        <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-10 text-center text-sm">
          No active recoveries yet. Recoveries begin once a claim is approved.
        </div>
      ) : (
        <div className="space-y-4">
          {recoveries.map((rec) => {
            const isFinder = String(rec.finder?._id) === String(user?._id);
            const myConfirmed = isFinder ? rec.finderConfirmed : rec.ownerConfirmed;
            return (
              <div
                key={rec._id}
                className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-headline font-bold text-base flex items-center gap-2">
                      <Handshake className="w-5 h-5 text-soft-teal" />
                      {rec.item?.title}
                    </h3>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                      Finder: {rec.finder?.name} • Owner: {rec.owner?.name}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusBadgeClass(rec.status)}`}>
                    {rec.status === 'Completed' ? 'Returned & Completed' : 'Handover In Progress'}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
                    <p className="font-semibold">1. Finder Handover Confirmation</p>
                    <p className="mt-1 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {rec.finderConfirmed ? '✓ Confirmed by Finder' : 'Pending Finder confirmation'}
                    </p>
                  </div>
                  <div className="p-3 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
                    <p className="font-semibold">2. Owner Receipt Confirmation</p>
                    <p className="mt-1 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {rec.ownerConfirmed ? '✓ Confirmed by Owner' : 'Pending Owner confirmation'}
                    </p>
                  </div>
                </div>

                {rec.status !== 'Completed' && !myConfirmed && (
                  <button
                    type="button"
                    onClick={() => handleConfirmRecovery(rec._id)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-DEFAULT text-xs font-semibold bg-deep-indigo hover:bg-indigo-700 text-white"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isFinder ? 'Confirm Item Handed Over' : 'Confirm Item Received'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default ClaimsRecoveryPage;
