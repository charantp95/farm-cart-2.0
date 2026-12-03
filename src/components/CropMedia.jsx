import { useState } from 'react';
import './CropMedia.css';

/**
 * CropMedia — Displays a crop's custom imageUrl when provided and valid,
 * gracefully falling back to the crop's emoji if empty or failed to load.
 */
function CropMedia({ crop, className = '', emojiClassName = '' }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const imageUrl = crop?.imageUrl?.trim() || '';
  const showImage = Boolean(imageUrl) && failedUrl !== imageUrl;

  if (showImage) {
    return (
      <img
        src={imageUrl}
        alt={crop?.name || 'Crop image'}
        className={`crop-media-img ${className}`.trim()}
        loading="lazy"
        onError={() => setFailedUrl(imageUrl)}
      />
    );
  }

  return (
    <span className={`crop-media-emoji ${emojiClassName}`.trim()} aria-hidden="true">
      {crop?.emoji || '🌱'}
    </span>
  );
}

export default CropMedia;
