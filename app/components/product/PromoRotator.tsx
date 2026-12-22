import { useEffect, useMemo, useState } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { usePromoLookups } from './usePromoLookups';
import type { ProductLike } from './ProductCard';

interface Props {
  product: ProductLike;
}

function getTextByDirection(textObj: any, isRTL: boolean): string {
  if (typeof textObj === 'string') return textObj;
  if (!textObj) return '';
  return isRTL
    ? textObj.ar || textObj.en || ''
    : textObj.en || textObj.ar || '';
}

export function PromoRotator({ product }: Props) {
  const { dir } = useTwilight() as any;
  const isRTL = dir === 'rtl';

  const { promoEnableCategory, promoLookup, promoCategoryLookup } =
    usePromoLookups();

  const matched = useMemo(() => {
    if (promoEnableCategory) {
      const catName = product?.category?.name?.trim();
      return catName ? promoCategoryLookup[catName] : undefined;
    }
    return product?.id != null ? promoLookup[String(product.id)] : undefined;
  }, [product, promoEnableCategory, promoLookup, promoCategoryLookup]);

  const items = useMemo(() => {
    if (!matched) return [];
    const result: { text: string; icon: string | null }[] = [];

    (['first', 'second', 'third'] as const).forEach((key) => {
      if (matched[key]) {
        const text = getTextByDirection(matched[key], isRTL);
        if (text) {
          result.push({ text, icon: matched[`${key}_icon`] || null });
        }
      }
    });

    // If only one text exists, duplicate so the rotate animation still works
    if (result.length === 1) result.push({ ...result[0] });

    return result;
  }, [matched, isRTL]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(-1);

  useEffect(() => {
    if (items.length <= 1) return;
    const interval = setInterval(() => {
      setPrevIndex((p) => (p === -1 ? currentIndex : currentIndex));
      setCurrentIndex((i) => (i + 1) % items.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [items.length, currentIndex]);

  if (!matched || items.length === 0) return null;

  return (
    <div
      className='promo-rotator-container'
      style={{ color: matched.color || 'inherit' }}
    >
      <div className='promo-text-wrapper'>
        {items.map((item, index) => {
          let cls = 'promo-text';
          if (index === currentIndex) cls += ' active';
          else if (index === prevIndex) cls += ' exit';
          return (
            <div key={index} className={cls} data-index={index}>
              {item.icon && <i className={item.icon} />}
              <span className='font-bold'>{item.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default PromoRotator;
