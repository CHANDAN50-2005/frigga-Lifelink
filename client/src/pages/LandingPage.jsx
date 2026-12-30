import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FilePlus2,
  PackageCheck,
  Sparkles,
  ShieldCheck,
  MessageSquare,
  MapPin,
  ArrowRight,
  CheckCircle2,
  Users,
} from 'lucide-react';
import api from '../services/api';
import { fadeUpVariant } from '../utils/constants';
import ItemCard from '../components/ItemCard';

const LandingPage = () => {
  const [stats, setStats] = useState({
    activeReports: 0,
    matchesFound: 0,
    itemsReturned: 0,
    recentFound: [],
  });

  useEffect(() => {
    const loadPublicStats = async () => {
      try {
        const { data } = await api.get('/items/public-stats');
        setStats(data.data);
      } catch {
        // Ignore if backend is offline
      }
    };
    loadPublicStats();
  }, []);

  const steps = [
    {
      num: '01',
      title: 'Report Lost or Found',
      desc: 'Use AI Assist to log item details, category, color, approximate area, and a photo in seconds.',
      icon: FilePlus2,
    },
    {
      num: '02',
      title: 'Intelligent Matching',
      desc: 'Our weighted algorithm compares category, name, color, location, date, and description.',
      icon: Sparkles,
    },
    {
      num: '03',
      title: 'Verify Ownership',
      desc: 'Claimants answer private identifying questions that only the true owner knows.',
      icon: ShieldCheck,
    },
    {
      num: '04',
      title: 'Two-Sided Recovery',
      desc: 'Coordinate safely via private chat and confirm handover on both sides.',
      icon: CheckCircle2,
    },
  ];

  const features = [
    {
      title: 'Weighted Similarity Engine',
      desc: 'Transparent 0–100% match scoring across 6 weighted parameters with visual score breakdowns.',
      icon: Sparkles,
      color: 'text-deep-indigo dark:text-dark-primary bg-light-primary-container dark:bg-dark-primary-container',
    },
    {
      title: 'Privacy-First Discovery',
      desc: 'Explore nearby found items on an interactive map using approximate zones—never exact home addresses.',
      icon: MapPin,
      color: 'text-soft-teal dark:text-dark-secondary bg-light-secondary-container dark:bg-dark-secondary-container',
    },
    {
      title: 'Protected Private Messaging',
      desc: 'Communicate internally with finders or owners without exposing personal phone numbers or emails.',
      icon: MessageSquare,
      color: 'text-light-success dark:text-dark-success bg-light-success-container dark:bg-dark-success-container',
    },
    {
      title: 'Community Trust & Moderation',
      desc: 'Duplicate detection prevents clutter, while role-based admin moderation keeps listings genuine.',
      icon: Users,
      color: 'text-light-warning dark:text-dark-warning bg-light-warning-container dark:bg-dark-warning-container',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-grid-subtle py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUpVariant}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Assisted Community Lost &amp; Found
            </div>

            <h1 className="font-headline text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface leading-[1.12]">
              Lost Something?{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-deep-indigo to-soft-teal dark:from-dark-primary dark:to-dark-secondary">
                Let&apos;s Help You Find It.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-2xl leading-relaxed">
              LifeLink connects people who have lost belongings with those who have found them
              through intelligent matching, private verification, and secure two-sided recovery.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/report-lost"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md text-sm font-semibold bg-deep-indigo hover:bg-indigo-700 text-white shadow-md hover:shadow-indigo-500/25 transition-all active:scale-[0.98]"
              >
                <FilePlus2 className="w-4 h-4" />
                Report Lost Item
              </Link>
              <Link
                to="/report-found"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md text-sm font-semibold bg-soft-teal hover:bg-teal-700 text-white shadow-md hover:shadow-teal-500/25 transition-all active:scale-[0.98]"
              >
                <PackageCheck className="w-4 h-4" />
                Report Found Item
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm font-semibold border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
              >
                Explore Found Items
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Live MongoDB Platform Counters */}
            <div className="pt-4 grid grid-cols-3 gap-4 max-w-lg">
              <div className="p-3 rounded-lg bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-low/80 border border-light-outline-variant dark:border-dark-outline-variant backdrop-blur-sm">
                <p className="font-headline text-2xl font-bold text-deep-indigo dark:text-dark-primary">
                  {stats.activeReports}
                </p>
                <p className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Active Reports
                </p>
              </div>
              <div className="p-3 rounded-lg bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-low/80 border border-light-outline-variant dark:border-dark-outline-variant backdrop-blur-sm">
                <p className="font-headline text-2xl font-bold text-soft-teal dark:text-dark-secondary">
                  {stats.matchesFound}
                </p>
                <p className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  AI Matches
                </p>
              </div>
              <div className="p-3 rounded-lg bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-low/80 border border-light-outline-variant dark:border-dark-outline-variant backdrop-blur-sm">
                <p className="font-headline text-2xl font-bold text-emerald-accent">
                  {stats.itemsReturned}
                </p>
                <p className="text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Items Returned
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-5"
          >
            <div className="rounded-xl bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border border-light-outline-variant dark:border-dark-outline-variant p-6 glow-card space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Intelligent Match Preview
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container">
                  92% Strong Match
                </span>
              </div>

              <div className="p-4 rounded-lg bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant space-y-2">
                <p className="text-sm font-semibold">Weighted 6-Factor Scoring</p>
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  Category (25%) • Item Name (20%) • Location (20%) • Color (15%) • Date (10%) • Description (10%)
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container">
                  <p className="font-semibold text-deep-indigo dark:text-dark-primary">Private Verification</p>
                  <p className="text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    Only true owners know hidden marks.
                  </p>
                </div>
                <div className="p-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container">
                  <p className="font-semibold text-soft-teal dark:text-dark-secondary">2-Sided Handover</p>
                  <p className="text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                    Both parties confirm safe return.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Recent Found Items Preview (Live from MongoDB) */}
      {stats.recentFound?.length > 0 && (
        <section className="py-14 px-4 sm:px-6 lg:px-8 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-headline text-2xl font-bold">Recently Reported Found Items</h2>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Live listings from community members ready for owner verification.
                </p>
              </div>
              <Link
                to="/explore"
                className="text-sm font-semibold text-deep-indigo dark:text-dark-primary inline-flex items-center gap-1 hover:underline"
              >
                Explore all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {stats.recentFound.map((item) => (
                <ItemCard key={item._id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section
        id="how-it-works"
        className="py-16 px-4 sm:px-6 lg:px-8 bg-light-surface-container-low/60 dark:bg-dark-surface-container-lowest/60 border-y border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-headline text-3xl font-bold mb-3">How LifeLink Works</h2>
            <p className="text-sm sm:text-base text-light-on-surface-variant dark:text-dark-on-surface-variant">
              A structured, transparent workflow designed to reunite belongings with their rightful owners safely.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map(({ num, title, desc, icon: Icon }) => (
              <div
                key={num}
                className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm hover:glow-card transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-headline text-xs font-bold px-2.5 py-1 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
                    Step {num}
                  </span>
                  <Icon className="w-5 h-5 text-deep-indigo dark:text-dark-primary" />
                </div>
                <h3 className="font-headline text-base font-semibold mb-2">{title}</h3>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section id="features" className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-headline text-3xl font-bold mb-3">Built for Accuracy &amp; Trust</h2>
            <p className="text-sm sm:text-base text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Every feature protects user privacy while maximizing recovery success.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map(({ title, desc, icon: Icon, color }) => (
              <div
                key={title}
                className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex items-start gap-4 hover:glow-card transition-shadow"
              >
                <div className={`w-11 h-11 rounded-md flex items-center justify-center shrink-0 ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-headline text-base font-semibold mb-1.5">{title}</h3>
                  <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
