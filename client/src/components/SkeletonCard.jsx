const SkeletonCard = () => (
  <div className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-4 animate-pulse">
    <div className="w-full h-44 rounded-md bg-light-surface-container dark:bg-dark-surface-container mb-4" />
    <div className="h-4 w-24 rounded bg-light-surface-container dark:bg-dark-surface-container mb-2" />
    <div className="h-5 w-3/4 rounded bg-light-surface-container dark:bg-dark-surface-container mb-3" />
    <div className="h-3 w-full rounded bg-light-surface-container dark:bg-dark-surface-container mb-2" />
    <div className="h-3 w-2/3 rounded bg-light-surface-container dark:bg-dark-surface-container" />
  </div>
);

export default SkeletonCard;
