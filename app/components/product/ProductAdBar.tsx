import { useEffect, useMemo, useRef } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { usePromoLookups } from './usePromoLookups';
import type { ProductLike } from './ProductCard';

interface Props {
  product: ProductLike;
}

export function ProductAdBar({ product }: Props) {
  const { dir } = useTwilight() as any;
  const isRTL = dir === 'rtl';

  const {
    adBarEnableCategory,
    adBarLookup,
    adBarCategoryLookup,
    adBarBgColor,
  } = usePromoLookups();

  const wrapperRef = useRef<HTMLDivElement>(null);

  const matched = useMemo(() => {
    if (adBarEnableCategory) {
      const catName = product?.category?.name?.trim();
      return catName ? adBarCategoryLookup[catName] : undefined;
    }
    return product?.id != null ? adBarLookup[String(product.id)] : undefined;
  }, [product, adBarEnableCategory, adBarLookup, adBarCategoryLookup]);

  const items = useMemo(() => {
    if (!matched) return [];
    const result: { text: string; color: string }[] = [];

    (['first', 'second', 'third'] as const).forEach((key) => {
      if (matched[key]) {
        const raw = matched[key];
        const text =
          typeof raw === 'string'
            ? raw
            : isRTL
              ? raw.ar || raw.en || ''
              : raw.en || raw.ar || '';
        if (text) {
          result.push({ text, color: matched.color || 'inherit' });
        }
      }
    });

    return result;
  }, [matched, isRTL]);

  useEffect(() => {
    const wrap = wrapperRef.current;
    if (!wrap || items.length === 0) return;

    // Measure the first row's scrollWidth after paint and set the duration.
    const raf = requestAnimationFrame(() => {
      const firstRow = wrap.querySelector<HTMLDivElement>(
        '.product-ad-bar-marquee-content',
      );
      if (!firstRow) return;
      const width = firstRow.scrollWidth;
      const duration = Math.max(width / 40, 5);
      wrap.style.setProperty('--marquee-duration', `${duration}s`);
    });

    return () => cancelAnimationFrame(raf);
  }, [items]);

  if (!matched || items.length === 0) return null;

  // Twig repeated the items list 5× inside each row
  const repeated = Array.from({ length: 5 }).flatMap((_, rep) =>
    items.map((ad, i) => (
      <span key={`${rep}-${i}`} className='product-ad-bar-marquee-item'>
        <span style={{ color: ad.color }}>{ad.text}</span>
      </span>
    )),
  );

  return (
    <div
      ref={wrapperRef}
      className='product-ad-bar-marquee-wrapper'
      style={{ backgroundColor: adBarBgColor }}
    >
      <div className='product-ad-bar-marquee-content'>{repeated}</div>
      <div className='product-ad-bar-marquee-content'>{repeated}</div>
    </div>
  );
}

export default ProductAdBar;
