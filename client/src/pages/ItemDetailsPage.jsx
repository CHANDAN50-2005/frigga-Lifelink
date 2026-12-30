import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin,
  Calendar,
  Tag,
  ShieldCheck,
  MessageSquare,
  Flag,
  ArrowLeft,
  Package,
  X,
  CheckCircle2,
} from 'lucide-react';
import api, { resolveImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { fadeUpVariant, getStatusBadgeClass } from '../utils/constants';
import LocationMap from '../components/LocationMap';

const ItemDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [verificationAnswer, setVerificationAnswer] = useState('');
  const [proofDetails, setProofDetails] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    const loadItem = async () => {
      try {
        const { data } = await api.get(`/items/${id}`);
        setItem(data.data.item);
      } catch (err) {
        setFeedback({ type: 'error', text: err.response?.data?.message || 'Item not found.' });
      } finally {
        setLoading(false);
      }
    };
    loadItem();
  }, [id]);

  const isOwnItem = user && item && String(item.reporter?._id) === String(user._id);

  const handleMessageReporter = async () => {
    if (!user) return navigate('/login');
    try {
      const { data } = await api.post('/messages/conversations', {
        itemId: item._id,
        recipientId: item.reporter._id,
      });
      navigate(`/messages?conversation=${data.data.conversation._id}`);
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Could not start chat.' });
    }
  };

  const handleSubmitClaim = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setSubmittingClaim(true);
    setFeedback({ type: '', text: '' });
    try {
      await api.post('/claims', {
        itemId: item._id,
        verificationAnswer,
        proofDetails,
      });
      setClaimModalOpen(false);
      setVerificationAnswer('');
      setProofDetails('');
      setFeedback({
        type: 'success',
        text: 'Ownership claim submitted! The finder will review your private verification details.',
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to submit claim.' });
    } finally {
      setSubmittingClaim(false);
    }
  };

  const handleFlag = async () => {
    if (!user) return navigate('/login');
    const reason = window.prompt('Reason for flagging this report:');
    if (!reason) return;
    try {
      await api.post(`/items/${item._id}/flag`, { reason });
      setFeedback({ type: 'success', text: 'Report flagged for administrator review.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to flag report.' });
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-12 px-4 text-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Loading item details...
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-5xl mx-auto py-12 px-4 text-center">
        <p className="font-headline text-lg font-semibold">Item not found</p>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 rounded-DEFAULT text-sm font-semibold bg-deep-indigo text-white"
        >
          Go Back
        </button>
      </div>
    );
  }

  const imgSrc = resolveImageUrl(item.imageUrl);

  return (
    <motion.div initial="hidden" animate="visible" variants={fadeUpVariant} className="max-w-5xl mx-auto space-y-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-deep-indigo"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      {feedback.text && (
        <div
          className={`p-3.5 rounded-DEFAULT text-sm flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container'
              : 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl overflow-hidden bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant h-80 flex items-center justify-center">
            {imgSrc ? (
              <img src={imgSrc} alt={item.title} className="w-full h-full object-cover" />
            ) : (
              <div className="text-center text-light-outline dark:text-dark-outline">
                <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-xs">No photograph uploaded</p>
              </div>
            )}
          </div>

          <LocationMap items={[item]} height="240px" />
        </div>

        <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${getStatusBadgeClass(item.type)}`}>
              {item.type} Item
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${getStatusBadgeClass(item.status)}`}>
              {item.status}
            </span>
          </div>

          <div>
            <h1 className="font-headline text-2xl sm:text-3xl font-bold">{item.title}</h1>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Reported by <span className="font-semibold">{item.reporter?.name}</span>
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div className="p-3 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2.5">
              <Tag className="w-4 h-4 text-deep-indigo dark:text-dark-primary" />
              <div>
                <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Category &amp; Color</p>
                <p className="font-semibold">
                  {item.category} • {item.color}
                </p>
              </div>
            </div>
            <div className="p-3 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-deep-indigo dark:text-dark-primary" />
              <div>
                <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Date {item.type === 'lost' ? 'Lost' : 'Found'}
                </p>
                <p className="font-semibold">{new Date(item.date).toLocaleDateString()}</p>
              </div>
            </div>
            <div className="sm:col-span-2 p-3 rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-soft-teal dark:text-dark-secondary" />
              <div>
                <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Approximate Location</p>
                <p className="font-semibold">
                  {item.area}, {item.city}
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1.5">
              Description
            </h2>
            <p className="text-sm leading-relaxed">{item.description}</p>
            {item.brand && (
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
                Brand: <span className="font-semibold">{item.brand}</span>
              </p>
            )}
          </div>

          {!isOwnItem && item.status !== 'returned' && (
            <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap gap-3">
              {item.type === 'found' && (
                <button
                  type="button"
                  onClick={() => (user ? setClaimModalOpen(true) : navigate('/login'))}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-DEFAULT text-sm font-semibold bg-deep-indigo hover:bg-indigo-700 text-white"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Submit Ownership Claim
                </button>
              )}
              <button
                type="button"
                onClick={handleMessageReporter}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-DEFAULT text-sm font-semibold bg-soft-teal hover:bg-teal-700 text-white"
              >
                <MessageSquare className="w-4 h-4" />
                Private Message
              </button>
              <button
                type="button"
                onClick={handleFlag}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-DEFAULT text-xs font-semibold border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error"
              >
                <Flag className="w-3.5 h-3.5" />
                Flag
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Ownership Claim Modal */}
      {claimModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-lg font-bold">Verify Ownership</h2>
              <button type="button" onClick={() => setClaimModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Your answer is kept strictly private and is only visible to the finder for verification.
            </p>
            <div className="p-3 rounded-md bg-light-primary-container/50 dark:bg-dark-primary-container/40 text-xs font-medium">
              <span className="font-bold">Finder&apos;s Question: </span>
              {item.verificationQuestion || 'Describe a unique mark, sticker, or hidden detail inside/on this item.'}
            </div>
            <form onSubmit={handleSubmitClaim} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Your Verification Answer *</label>
                <textarea
                  required
                  minLength={5}
                  rows={3}
                  value={verificationAnswer}
                  onChange={(e) => setVerificationAnswer(e.target.value)}
                  placeholder="Provide specific identifying details..."
                  className="w-full px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Additional Proof Details (Optional)</label>
                <input
                  type="text"
                  value={proofDetails}
                  onChange={(e) => setProofDetails(e.target.value)}
                  placeholder="e.g. Purchase receipt date, serial suffix..."
                  className="w-full px-3 py-2 rounded-DEFAULT text-sm bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setClaimModalOpen(false)}
                  className="px-4 py-2 rounded-DEFAULT text-xs font-semibold border border-light-outline-variant dark:border-dark-outline-variant"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingClaim}
                  className="px-5 py-2 rounded-DEFAULT text-xs font-semibold bg-deep-indigo text-white"
                >
                  {submittingClaim ? 'Submitting...' : 'Submit Claim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ItemDetailsPage;
