import { GatsbyImage } from 'gatsby-plugin-image';
import React, { useEffect, useCallback, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Lightbox Component
 *
 * Full-screen image viewer with navigation controls, ported from the agency's
 * shared gallery lightbox. Supports keyboard navigation (arrow keys, Escape)
 * and click-outside-to-close.
 *
 * Adapted for this site: styles are Tailwind classes plus a few inline values
 * (this site has no styled-components), and the three icons are inline SVG
 * (this site has no react-icons). Behaviour and measurements are unchanged.
 *
 * Props:
 * - images: Array of { full: gatsbyImageData, thumbAlt: string, url: string }
 * - currentIndex: Currently displayed image index
 * - isOpen: Whether the lightbox is visible
 * - onClose: Function to close the lightbox
 * - onNext: Function to go to next image
 * - onPrev: Function to go to previous image
 */

const roundButton =
  'absolute z-10 flex items-center justify-center rounded-full text-white bg-white bg-opacity-10 hover:bg-opacity-25 transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 focus:ring-accent';
const navButton = `${roundButton} top-1/2 transform -translate-y-1/2 w-12 h-12 md:w-14 md:h-14 disabled:opacity-30 disabled:cursor-not-allowed`;

const Icon = ({ children }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
);

const Lightbox = ({ images = [], currentIndex = 0, isOpen = false, onClose, onNext, onPrev }) => {
  // The portal mounts after hydration: rendering it during the first client render
  // (server rendered nothing there) is a hydration mismatch.
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);
  const currentImage = images[currentIndex];
  const hasNext = currentIndex < images.length - 1;
  const hasPrev = currentIndex > 0;

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'Escape':
          if (onClose) onClose();
          break;
        case 'ArrowRight':
          if (hasNext && onNext) onNext();
          break;
        case 'ArrowLeft':
          if (hasPrev && onPrev) onPrev();
          break;
        default:
          break;
      }
    },
    [isOpen, hasNext, hasPrev, onClose, onNext, onPrev]
  );

  // Add/remove keyboard event listener
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // Prevent body scroll when lightbox is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  // Handle click on overlay (close if clicking outside image)
  const handleOverlayClick = (e) => {
    // Only close if clicking directly on the overlay, not on children
    if (e.target === e.currentTarget) {
      if (onClose) onClose();
    }
  };

  if (!currentImage) return null;

  // Use portal to render at document body, escaping any stacking context
  // that could trap the lightbox below the fixed navbar
  if (!isMounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      aria-hidden={!isOpen}
      onClick={handleOverlayClick}
      className="fixed inset-0 flex items-center justify-center"
      style={{
        background: 'rgba(0, 0, 0, 0.95)',
        zIndex: 9999,
        opacity: isOpen ? 1 : 0,
        visibility: isOpen ? 'visible' : 'hidden',
        transition: 'opacity 0.3s ease, visibility 0.3s ease',
      }}
    >
      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close lightbox"
        className={`${roundButton} w-11 h-11 md:w-12 md:h-12`}
        style={{ top: 24, right: 24 }}
      >
        <Icon>
          <line x1="5" y1="5" x2="19" y2="19" />
          <line x1="19" y1="5" x2="5" y2="19" />
        </Icon>
      </button>

      {/* Previous button */}
      {images.length > 1 && (
        <button
          type="button"
          className={`${navButton} left-4 md:left-6`}
          onClick={onPrev}
          disabled={!hasPrev}
          aria-label="Previous image"
        >
          <Icon>
            <polyline points="15 4 7 12 15 20" />
          </Icon>
        </button>
      )}

      {/* Image. It mounts only while open, fresh for each image (key), loading
          eager: mounted hidden with lazy loading, gatsby-plugin-image can fail to
          insert its picture and the lightbox opens black. */}
      <div
        className="relative flex items-center justify-center"
        style={{ maxWidth: '90vw', maxHeight: '85vh' }}
      >
        {isOpen && (
          <GatsbyImage
            key={currentImage.url || currentIndex}
            image={currentImage.full}
            alt={currentImage.thumbAlt || ''}
            title={currentImage.thumbTitle || ''}
            objectFit="contain"
            loading="eager"
            style={{ maxWidth: '90vw', maxHeight: '85vh' }}
            imgStyle={{ objectFit: 'contain', maxHeight: '85vh' }}
          />
        )}
      </div>

      {/* Next button */}
      {images.length > 1 && (
        <button
          type="button"
          className={`${navButton} right-4 md:right-6`}
          onClick={onNext}
          disabled={!hasNext}
          aria-label="Next image"
        >
          <Icon>
            <polyline points="9 4 17 12 9 20" />
          </Icon>
        </button>
      )}

      {/* Caption (if alt text exists) */}
      {currentImage.thumbAlt && (
        <div
          className="absolute z-10 px-4 py-2 text-sm text-center text-white rounded-lg md:text-base"
          style={{
            bottom: 70,
            left: '50%',
            transform: 'translateX(-50%)',
            maxWidth: '80%',
            background: 'rgba(0, 0, 0, 0.5)',
          }}
        >
          {currentImage.thumbAlt}
        </div>
      )}

      {/* Image counter */}
      {images.length > 1 && (
        <div
          className="absolute z-10 px-4 py-2 text-sm font-medium text-white"
          style={{
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(0, 0, 0, 0.5)',
            borderRadius: 20,
          }}
        >
          {currentIndex + 1} of {images.length}
        </div>
      )}
    </div>,
    document.body
  );
};

export default Lightbox;
