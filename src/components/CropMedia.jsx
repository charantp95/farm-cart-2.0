import { useState } from 'react';
import './CropMedia.css';

/**
 * CropMedia — Displays real product photography.
 * No cartoon graphics or product emojis: if no valid genuine image
 * is uploaded yet, renders a clean neutral photographic placeholder.
 */
function CropMedia({ crop, className = '' }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const imageUrl = (crop?.imageUrl || crop?.primaryImageUrl || '').trim();
  const showImage = Boolean(imageUrl) && failedUrl !== imageUrl;

  if (showImage) {
    return (
      <img
        src={imageUrl}
        alt={crop?.name || 'Agricultural product'}
        className={`crop-media-img ${className}`.trim()}
        loading="lazy"
        onError={() => setFailedUrl(imageUrl)}
      />
    );
  }

  return (
    <div className={`crop-media-placeholder ${className}`.trim()} role="img" aria-label="No product photograph uploaded yet">
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <circle cx="8.5" cy="10.5" r="1.5" />
        <path d="M21 15l-5-5L5 19" />
      </svg>
      <span>Photo pending</span>
    </div>
  );
}

export default CropMedia;
