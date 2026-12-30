import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Calendar, Tag, ArrowUpRight, Package } from 'lucide-react';
import { resolveImageUrl } from '../services/api';
import { getStatusBadgeClass } from '../utils/constants';

const ItemCard = ({ item, actionSlot }) => {
  const imgSrc = resolveImageUrl(item.imageUrl);

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.15 }}
      className="group rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
    >
      <div className="relative h-48 bg-light-surface-container-low dark:bg-dark-surface-container overflow-hidden">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-light-outline dark:text-dark-outline">
            <Package className="w-10 h-10 mb-1.5 opacity-60" />
            <span className="text-xs font-medium">No photo provided</span>
          </div>
        )}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${getStatusBadgeClass(
              item.type
            )}`}
          >
            {item.type}
          </span>
          {item.status && item.status !== 'active' && (
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${getStatusBadgeClass(
                item.status
              )}`}
            >
              {item.status}
            </span>
          )}
        </div>
        {typeof item.distanceKm === 'number' && (
          <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-black/65 text-white backdrop-blur-sm">
            ~{item.distanceKm} km away
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center gap-1.5 text-xs font-medium text-deep-indigo dark:text-dark-primary mb-1">
          <Tag className="w-3.5 h-3.5" />
          <span>{item.category}</span>
          {item.color && <span className="text-light-outline dark:text-dark-outline">• {item.color}</span>}
        </div>

        <h3 className="font-headline text-base font-semibold text-light-on-surface dark:text-dark-on-surface line-clamp-1 mb-1.5">
          {item.title}
        </h3>

        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2 mb-4 flex-1">
          {item.description}
        </p>

        <div className="space-y-1.5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant border-t border-light-outline-variant dark:border-dark-outline-variant pt-3 mb-3">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-soft-teal dark:text-dark-secondary shrink-0" />
            <span className="truncate">
              {item.area}, {item.city}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-deep-indigo dark:text-dark-primary shrink-0" />
            <span>{new Date(item.date).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/items/${item._id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-DEFAULT text-xs font-semibold bg-deep-indigo hover:bg-indigo-700 text-white transition-colors"
          >
            View Details
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          {actionSlot}
        </div>
      </div>
    </motion.div>
  );
};

export default ItemCard;
