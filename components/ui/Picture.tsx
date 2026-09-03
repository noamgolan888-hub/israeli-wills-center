import { requireImage } from '@/lib/images';

interface PictureProps {
  /** Image id from content/images.json. */
  id: string;
  /** Overrides the alt text stored with the asset. Use for context-specific copy. */
  alt?: string;
  /** The `sizes` attribute. Get this right or the browser over-downloads. */
  sizes: string;
  /** Above-the-fold images only: skips lazy loading and raises fetch priority. */
  priority?: boolean;
  className?: string;
  /** Applied to the <img>; use to control object-fit within a fixed ratio box. */
  imgClassName?: string;
}

const srcset = (id: string, widths: number[], ext: string): string =>
  widths.map((w) => `/images/${id}-${w}.${ext} ${w}w`).join(', ');

/**
 * Static responsive image. The derivatives are produced ahead of time by
 * scripts/build-images.mjs, so no runtime image optimiser is involved.
 * Width and height are always emitted to reserve layout space (no CLS).
 */
export function Picture({ id, alt, sizes, priority = false, className, imgClassName }: PictureProps) {
  const asset = requireImage(id);
  const widest = asset.widths[asset.widths.length - 1] ?? asset.width;

  return (
    <picture className={className}>
      <source type="image/avif" srcSet={srcset(id, asset.widths, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcset(id, asset.widths, 'webp')} sizes={sizes} />
      <img
        src={`/images/${id}-${widest}.jpg`}
        srcSet={srcset(id, asset.widths, 'jpg')}
        sizes={sizes}
        alt={alt ?? asset.alt}
        width={asset.width}
        height={asset.height}
        className={imgClassName}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
      />
    </picture>
  );
}
