export const ITEM_CATEGORIES = [
  'Electronics',
  'Documents & IDs',
  'Wallets & Bags',
  'Keys',
  'Jewelry & Watches',
  'Clothing & Accessories',
  'Pets',
  'Books & Stationery',
  'Sports & Gear',
  'Other',
];

export const CITY_COORDS = {
  bengaluru: [12.9716, 77.5946],
  bangalore: [12.9716, 77.5946],
  mumbai: [19.076, 72.8777],
  delhi: [28.6139, 77.209],
  hyderabad: [17.385, 78.4867],
  chennai: [13.0827, 80.2707],
  pune: [18.5204, 73.8567],
  kolkata: [22.5726, 88.3639],
};

export const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'Strong Match':
    case 'Approved':
    case 'Completed':
    case 'returned':
      return 'bg-light-success-container text-light-on-success-container dark:bg-dark-success-container dark:text-dark-on-success-container';
    case 'Possible Match':
    case 'Pending':
    case 'Under Review':
    case 'matched':
    case 'claimed':
      return 'bg-light-warning-container text-light-on-warning-container dark:bg-dark-warning-container dark:text-dark-on-warning-container';
    case 'Rejected':
    case 'removed':
    case 'lost':
      return 'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container';
    case 'found':
    case 'active':
      return 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container';
    default:
      return 'bg-light-surface-container text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant';
  }
};

export const fadeUpVariant = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
};
