import { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ZoomIn, ChevronLeft, ChevronRight } from 'lucide-react';
import { LazyImage } from './LazyImage';
import { cn } from '@/lib/utils';
import type { FurnitureImage } from '@/types';

export function ImageGallery({ images, alt }: { images: FurnitureImage[]; alt: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  if (images.length === 0) {
    return <LazyImage src={null} alt={alt} className="aspect-square w-full rounded-xl" />;
  }

  const active = images[activeIndex];
  const next = () => setActiveIndex((i) => (i + 1) % images.length);
  const prev = () => setActiveIndex((i) => (i - 1 + images.length) % images.length);

  return (
    <div className="space-y-3">
      <div
        className="group relative aspect-square w-full cursor-zoom-in overflow-hidden rounded-xl border border-border"
        onClick={() => setZoomOpen(true)}
      >
        <LazyImage src={active.url} alt={alt} className="h-full w-full" />
        <div className="absolute right-3 top-3 rounded-full bg-black/50 p-2 text-white opacity-0 transition-opacity group-hover:opacity-100">
          <ZoomIn className="h-4 w-4" />
        </div>
      </div>

      {images.length > 1 && (
        <div className="scrollbar-thin flex gap-2 overflow-x-auto pb-1">
          {images.map((img, index) => (
            <button
              key={img.id}
              onClick={() => setActiveIndex(index)}
              className={cn(
                'h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors',
                index === activeIndex ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
              )}
            >
              <LazyImage src={img.url} alt={`${alt} ${index + 1}`} className="h-full w-full" />
            </button>
          ))}
        </div>
      )}

      {zoomOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4"
            onClick={() => setZoomOpen(false)}
          >
            <button className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
              <X className="h-5 w-5" />
            </button>
            {images.length > 1 && (
              <>
                <button
                  className="absolute left-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
                  onClick={(e) => {
                    e.stopPropagation();
                    prev();
                  }}
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  className="absolute right-4 top-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
                  onClick={(e) => {
                    e.stopPropagation();
                    next();
                  }}
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
            <img
              src={active.url ?? ''}
              alt={alt}
              className="max-h-[90vh] max-w-[90vw] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>,
          document.body
        )}
    </div>
  );
}
