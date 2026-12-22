import { useMemo } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';

function getSetting(
  settings: Record<string, any> | undefined,
  key: string,
  fallback: any,
) {
  const val = settings?.[key];
  if (val === undefined || val === null) return fallback;
  if (typeof val === 'object' && !Array.isArray(val) && 'value' in val)
    return val.value;
  if (
    Array.isArray(val) &&
    val.length > 0 &&
    typeof val[0] === 'object' &&
    'value' in val[0]
  ) {
    return val[0].value;
  }
  if (val === 'true') return true;
  if (val === 'false') return false;
  return val;
}

export interface PromoLookups {
  promoEnableCategory: boolean;
  promoLookup: Record<string, any>;
  promoCategoryLookup: Record<string, any>;
  adBarEnableCategory: boolean;
  adBarLookup: Record<string, any>;
  adBarCategoryLookup: Record<string, any>;
  adBarBgColor: string;
}

export function usePromoLookups(): PromoLookups {
  const { theme } = useTwilight();
  const settings = theme?.settings as Record<string, any> | undefined;

  return useMemo(() => {
    /* ── Promo carousel lookups ── */
    const promoEnabled = !!getSetting(
      settings,
      'product_card_options_enable_promo_carousel',
      false,
    );
    const promoList = getSetting(
      settings,
      'product_card_options_promo_carousel',
      [],
    );
    const promoEnableCategory = !!getSetting(
      settings,
      'product_card_options_promo_carousel_enable_category',
      false,
    );

    const promoLookup: Record<string, any> = {};
    const promoCategoryLookup: Record<string, any> = {};

    if (promoEnabled && Array.isArray(promoList)) {
      promoList.forEach((promo: any) => {
        if (promoEnableCategory) {
          if (promo?.category && Array.isArray(promo.category)) {
            promo.category.forEach((cat: any) => {
              const catName =
                typeof cat === 'object' && cat !== null
                  ? cat.label || cat.name
                  : cat;
              if (catName && typeof catName === 'string') {
                promoCategoryLookup[catName.trim()] = promo;
              }
            });
          }
        } else {
          // New Salla schema: products.value is the array
          if (promo?.products?.value && Array.isArray(promo.products.value)) {
            promo.products.value.forEach((p: any) => {
              if (p !== null && p !== undefined) promoLookup[String(p)] = promo;
            });
          }
          // Old schema: products is the array
          else if (promo?.products && Array.isArray(promo.products)) {
            promo.products.forEach((p: any) => {
              let rawId = p;
              if (typeof p === 'object' && p !== null)
                rawId = p.value || p.key || p.id;
              if (rawId !== null && rawId !== undefined)
                promoLookup[String(rawId)] = promo;
            });
          }
        }
      });
    }

    /* ── Ad bar lookups ── */
    const adBarEnabled = !!getSetting(
      settings,
      'product_card_options_enable_ad_bar',
      false,
    );
    const adBarList = getSetting(settings, 'product_card_ad_bar', []);
    const adBarEnableCategory = !!getSetting(
      settings,
      'product_card_options_ad_bar_category_enabled',
      false,
    );
    const adBarBgColor = String(
      getSetting(settings, 'product_card_ad_bar_bg_color', '#000') || '#000',
    );

    const adBarLookup: Record<string, any> = {};
    const adBarCategoryLookup: Record<string, any> = {};

    if (adBarEnabled && Array.isArray(adBarList)) {
      adBarList.forEach((item: any) => {
        if (adBarEnableCategory) {
          if (item?.category && Array.isArray(item.category)) {
            item.category.forEach((cat: any) => {
              const catName = cat?.label || cat?.name || cat?.value || cat;
              if (catName && typeof catName === 'string') {
                adBarCategoryLookup[catName.trim()] = item;
              }
            });
          }
        } else {
          if (item?.products && Array.isArray(item.products)) {
            item.products.forEach((p: any) => {
              let rawId = p;
              if (typeof p === 'object' && p !== null)
                rawId = p.value || p.key || p.id;
              const id = String(rawId);
              if (id && id !== 'undefined') adBarLookup[id] = item;
            });
          }
        }
      });
    }

    return {
      promoEnableCategory,
      promoLookup,
      promoCategoryLookup,
      adBarEnableCategory,
      adBarLookup,
      adBarCategoryLookup,
      adBarBgColor,
    };
  }, [settings]);
}
