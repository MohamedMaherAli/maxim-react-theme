import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useWishlist } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import { product as productApi } from '@salla.sa/twilight-theme-engine/api/product';
import { QuickView } from './QuickView';
import { PromoRotator } from './PromoRotator';
import { ProductAdBar } from './ProductAdBar';

/* ─── Salla web components typings ───────────────────────────────────────── */
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'salla-add-product-button': any;
      'salla-product-options': any;
      'salla-count-down': any;
      'salla-progress-bar': any;
      'salla-quantity-input': any;
      'salla-loading': any;
      'salla-installment': any;
      'salla-slider': any;
      'salla-social-share': any;
      'salla-button': any;
      'product-ad-bar': any;
      'product-promo-rotator': any;
      'sale-count-down': any;
    }
  }
}

export function salla(): any {
  return (window as any).salla;
}

export type ButtonStyle =
  | 'classic'
  | 'classic1'
  | 'simple'
  | 'modern'
  | 'modern1'
  | 'clinder'
  | 'clinder1';
export type SaleBadge = 'hide' | 'sale' | 'percentage' | 'value';

export interface ProductLike {
  id: number | string;
  name: string;
  url: string;
  subtitle?: string;
  description?: string;
  image?: { url?: string; alt?: string };
  thumbnail?: string;
  images?: any[];
  price?: number;
  regular_price?: number;
  sale_price?: number;
  starting_price?: number | false;
  is_on_sale?: boolean;
  status?: string;
  type?: string;
  has_preorder_campaign?: boolean;
  add_to_cart_label?: string;
  is_out_of_stock?: boolean;
  is_hidden_quantity?: boolean;
  can_quick_buy?: boolean;
  is_require_shipping?: boolean;
  promotion_title?: string;
  preorder?: { label?: string };
  rating?: { stars?: number };
  discount_ends?: string | number;
  max_quantity?: number;
  base_currency_price?: { amount: number };
  donation?: any;
  options?: any[];
  tags?: { name: string }[];
  brand?: { name?: string; logo?: string };
  notify_availability?: any;
  has_options?: boolean;
  [k: string]: any;
}

export function getSetting(
  settings: Record<string, any>,
  key: string,
  fallback: any,
) {
  const val = settings[key];
  if (val === undefined || val === null) return fallback;
  if (typeof val === 'object' && !Array.isArray(val) && 'value' in val)
    return val.value;
  if (
    Array.isArray(val) &&
    val.length > 0 &&
    typeof val[0] === 'object' &&
    'value' in val[0]
  )
    return val[0].value;
  if (val === 'true') return true;
  if (val === 'false') return false;
  return val;
}

export function parseCardSettings(rawSettings?: Record<string, any>) {
  const s = rawSettings ?? {};
  return {
    fitType: salla()?.config?.get?.('store.settings.product.fit_type') as
      | string
      | undefined,
    imageHeight:
      Number(getSetting(s, 'product_card_options_image_height', 17)) * 16 ||
      272,
    videoHeight: Number(getSetting(s, '__videoCardHeight', 17)) * 16 || 272,
    changeImageOnHover: getSetting(
      s,
      'product_card_options_image_hover_change',
      false,
    ),
    shine: getSetting(s, 'product_card_options_image_hover_ray', false),
    zoom: getSetting(s, 'product_card_options_iamge_hover_zoom', false),
    buttonStyle: getSetting(
      s,
      'product_card_options_buttons_style',
      'classic',
    ) as ButtonStyle,
    enableCountDown: getSetting(
      s,
      'product_card_options_enable_sale_count_down',
      false,
    ),
    saleBadge: getSetting(
      s,
      'product_card_options_sale_badge',
      'hide',
    ) as SaleBadge,
    hideQuickView: getSetting(s, 'product_card_options_hide_quick_view', false),
    hideWishlist: getSetting(
      s,
      'product_card_options_hide_add_wishlist',
      false,
    ),
    actionsCircle: getSetting(
      s,
      'product_card_options_wishlist_quickview_is_circle',
      false,
    ),
    enablePromotionTitle: getSetting(
      s,
      'product_card_options_enable_promotion_title',
      true,
    ),
    enablePriceColor: getSetting(
      s,
      'product_card_options_enable_price_change',
      false,
    ),
    mainPriceColor: getSetting(s, 'product_card_options_main_price_color', ''),
    salePriceColor: getSetting(s, 'product_card_options_sale_price_color', ''),
    beforeSalePriceColor: getSetting(
      s,
      'product_card_options_before_sale_price_color',
      '',
    ),
    enableTitleColor: getSetting(
      s,
      'product_card_options_enable_title_color_change',
      false,
    ),
    titleColor: getSetting(s, 'product_card_options_title_color', ''),
    enableSubtitle: getSetting(s, 'product_card_options_enable_subtitle', true),
    enableSubtitleColor: getSetting(
      s,
      'product_card_options_enable_subtitle_color_change',
      false,
    ),
    subtitleColor: getSetting(s, 'product_card_options_subtitle_color', ''),
    enableAdBar: getSetting(s, 'product_card_options_enable_ad_bar', false),
    enablePromoCarousel: getSetting(
      s,
      'product_card_options_enable_promo_carousel',
      false,
    ),
    placeholder: salla()?.url?.asset?.(getSetting(s, 'placeholder', '')) || '',
    showDash: !!salla()?.config?.get?.(
      'store.settings.product.show_price_as_dash',
    ),
    colorChangeEnabled: getSetting(
      s,
      'product_card_options_add_to_cart_change_color_enabled',
      false,
    ),
    btnBg: getSetting(s, 'product_card_options_add_to_cart_bg_color', ''),
    btnTxt: getSetting(s, 'product_card_options_add_to_cart_txt_color', ''),
  };
}
export type Settings = ReturnType<typeof parseCardSettings>;

export function money(
  price?: number | string | null,
  showDash = false,
): string {
  if (!price || Number(price) === 0) return showDash ? '-' : '';
  return salla()?.money?.(price) ?? String(price);
}

let __translationsEnsured = false;
export function ensureTranslations() {
  if (__translationsEnsured) return;
  __translationsEnsured = true;
  salla()?.lang?.addBulk?.({
    'common.viewproduct.available': { ar: 'متوفر', en: 'Available' },
    'common.viewproduct.unavailable': { ar: 'غير متوفر', en: 'Unavailable' },
    'common.viewproduct.sale': { ar: 'خصم', en: 'Sale' },
    'common.viewproduct.save': { ar: 'وفر', en: 'Save' },
    'common.error_loading_product_details': {
      ar: 'حدث خطأ أثناء تحميل تفاصيل المنتج.',
      en: 'An error occurred while loading product details.',
    },
  });
}

function useAddButtonLabel(product: ProductLike) {
  const { t } = useTranslation();
  return useCallback(() => {
    if (product.has_preorder_campaign)
      return t('pages.products.pre_order_now', 'Pre-order now');
    if (product.status === 'sale' && product.type === 'booking')
      return t('pages.cart.book_now', 'Book now');
    if (product.status === 'sale')
      return t('pages.cart.add_to_cart', 'Add to cart');
    if (product.type !== 'donating')
      return t('pages.products.out_of_stock', 'Out of stock');
    return t('pages.products.donation_exceed', 'Donation exceeded');
  }, [product, t]);
}

function getSectionVideoUrl(
  sectionId: string | undefined,
  id: ProductLike['id'],
) {
  const items = (window as any).__productVideoData?.[sectionId || '']?.items;
  if (!Array.isArray(items)) return null;
  const m = items.find(
    (it: any) => Array.isArray(it) && String(it[0]) === String(id),
  );
  const url = m?.[1];
  return typeof url === 'string' && url.trim() ? url.trim() : null;
}
function getSectionVideoHeight(
  sectionId: string | undefined,
  fallback: number,
) {
  const h = (window as any).__productVideoData?.[sectionId || '']?.cardHeight;
  return h ? h * 16 : fallback;
}

/* ─── Options conversion (Used by QuickView) ───────────────────────────── */
export function convertSelectsToBoxes(container: HTMLElement) {
  container
    .querySelectorAll<HTMLSelectElement>(
      '.s-product-options-option-content select:not([data-converted="true"])',
    )
    .forEach((select) => {
      select.setAttribute('data-converted', 'true');
      let box = select.nextElementSibling as HTMLElement | null;
      if (!box || !box.classList.contains('options-box-container')) {
        box = document.createElement('div');
        box.className = 'options-box-container';
        select.parentNode?.appendChild(box);
      } else {
        box.innerHTML = '';
      }
      Array.from(select.options).forEach((opt) => {
        if (opt.value === '') return;
        const el = document.createElement('div');
        el.className = 'option-box';
        el.innerText = opt.text;
        el.dataset.value = opt.value;
        if (select.value === opt.value) el.classList.add('is-selected');
        el.addEventListener('click', () => {
          select.value = opt.value;
          select.dispatchEvent(new Event('change', { bubbles: true }));
          box!
            .querySelectorAll('.option-box')
            .forEach((b) => b.classList.remove('is-selected'));
          el.classList.add('is-selected');
        });
        box!.appendChild(el);
      });
      select.addEventListener('change', () => {
        box!.querySelectorAll('.option-box').forEach((b) => {
          b.classList.toggle(
            'is-selected',
            (b as HTMLElement).dataset.value === select.value,
          );
        });
      });
    });
}

export function useOptionsConversion(
  ref: React.RefObject<HTMLElement | null>,
  enabled: boolean,
  deps: unknown[] = [],
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;
    const run = () => convertSelectsToBoxes(el);
    run();
    const obs = new MutationObserver(run);
    obs.observe(el, { childList: true, subtree: true });
    const t1 = window.setTimeout(run, 500);
    const t2 = window.setTimeout(run, 1500);
    return () => {
      obs.disconnect();
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, enabled, ...deps]);
}

/* ─── Sub-components ───────────────────────────────────────────────────── */
function CardBadges({
  product,
  settings,
}: {
  product: ProductLike;
  settings: Settings;
}) {
  const { t } = useTranslation();
  const items: string[] = [];
  if (product.preorder?.label) items.push(product.preorder.label);
  else if (settings.enablePromotionTitle && product.promotion_title)
    items.push(product.promotion_title);

  if (product.is_on_sale && settings.saleBadge !== 'hide') {
    const regular = parseFloat(String(product.regular_price ?? 0));
    const sale = parseFloat(String(product.sale_price ?? 0));
    if (settings.saleBadge === 'sale')
      items.push(t('common.viewproduct.sale', 'Sale'));
    else if (regular > 0 && !isNaN(sale) && regular > sale) {
      if (settings.saleBadge === 'percentage')
        items.push(`-${Math.round(((regular - sale) / regular) * 100)}%`);
      else if (settings.saleBadge === 'value')
        items.push(
          `${t('common.viewproduct.save', 'Save')} ${money((regular - sale).toFixed(1))}`,
        );
    }
  }
  if (!items.length) return null;
  return (
    <div className='s-product-card-badges absolute top-2 left-2 z-10 flex flex-col items-end gap-1'>
      {items.map((txt, i) => (
        <div
          key={i}
          className='inline-block bg-red-500 text-white text-xs px-1.5 py-0.5'
          style={{ borderRadius: 'var(--main-theme-border-radius)' }}
          dangerouslySetInnerHTML={{
            __html: txt.startsWith('-') ? `<span dir="ltr">${txt}</span>` : txt,
          }}
        />
      ))}
    </div>
  );
}

function CardImage({
  product,
  settings,
  videoUrl,
  fullImage,
  heightToUse,
  isHovered,
  secondaryImage,
}: {
  product: ProductLike;
  settings: Settings;
  videoUrl?: string;
  fullImage?: boolean;
  heightToUse: number;
  isHovered: boolean;
  secondaryImage?: string | null;
}) {
  const rawUrl = product.image?.url || product.thumbnail || '';
  const isPlaceholder = salla()?.url?.is_placeholder?.(rawUrl);
  const fitClass = `s-product-card-image-${isPlaceholder ? 'contain' : settings.fitType || 'cover'}`;

  return (
    <div
      className={`${fullImage ? 's-product-card-image-full' : 's-product-card-image'} relative ${settings.shine ? 'maxim-effect-shine' : ''} ${settings.zoom ? 'maxim-effect-zoom' : ''}`}
      style={{
        ...(settings.fitType && !fullImage
          ? { minHeight: heightToUse, maxHeight: heightToUse }
          : {}),
        backgroundColor: 'inherit',
      }}
    >
      <a
        href={product.url}
        className='relative block w-full h-full'
        aria-label={product.image?.alt || product.name}
        style={videoUrl ? { height: '100%' } : undefined}
      >
        {videoUrl ? (
          <video
            className={`${fitClass} product-card-video`}
            src={`${videoUrl}#t=0.001`}
            autoPlay
            muted
            loop
            playsInline
            preload='auto'
            style={{
              visibility: 'visible',
              height: '100%',
              width: '100%',
              minHeight: heightToUse,
              backgroundColor: 'transparent',
            }}
          />
        ) : (
          <>
            <img
              className={`${fitClass} w-full h-full object-cover transition-opacity duration-300 ${isHovered && secondaryImage ? 'opacity-0' : 'opacity-100'}`}
              src={rawUrl || settings.placeholder}
              alt={product.image?.alt || product.name}
              loading='lazy'
            />
            {secondaryImage && (
              <img
                className={`${fitClass} absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
                src={secondaryImage}
                alt={product.name}
                loading='lazy'
              />
            )}
          </>
        )}
        <CardBadges product={product} settings={settings} />
      </a>
      {fullImage && (
        <a
          href={product.url}
          aria-label={product.name}
          className='s-product-card-overlay'
        />
      )}
    </div>
  );
}

function CardActions({
  product,
  settings,
  onQuickView,
}: {
  product: ProductLike;
  settings: Settings;
  onQuickView: () => void;
}) {
  const { t } = useTranslation();
  const wishlist = useWishlist();
  const id = Number(product.id);
  const inWishlist = wishlist.has(id);
  const [loading, setLoading] = useState(false);

  if (settings.hideQuickView && settings.hideWishlist) return null;

  return (
    <div className='absolute top-2 right-2 z-2'>
      <div
        className={`modern-style-action-btns flex flex-col-reverse justify-center items-center w-full ${settings.actionsCircle ? 'is-circle' : ''}`}
      >
        {!settings.hideQuickView && (
          <button
            type='button'
            className='quick-view flex items-center justify-center'
            onClick={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              if (loading) return;
              setLoading(true);
              try {
                await onQuickView();
              } finally {
                setLoading(false);
              }
            }}
            disabled={loading}
            aria-label={t('pages.products.quick_view', 'Quick view')}
          >
            {loading ? (
              <salla-loading size='16' width='16' color='pink' />
            ) : (
              <i className='sicon-redeye default-quick-view-icon' />
            )}
          </button>
        )}
        {!settings.hideWishlist && (
          <button
            type='button'
            aria-label={t('pages.wishlist.toggle', 'Add or remove to wishlist')}
            className={`s-product-card-wishlist-btn flex items-center justify-center animated ${inWishlist ? 's-product-card-wishlist-added pulse-anime' : 'not-added un-favorited'}`}
            data-id={id}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              wishlist.toggle(id);
            }}
          >
            <i className='sicon-heart' />
          </button>
        )}
      </div>
    </div>
  );
}

function CardPrice({
  product,
  settings,
  pulseKey,
}: {
  product: ProductLike;
  settings: Settings;
  pulseKey: number;
}) {
  const styleFor = (k: 'main' | 'sale' | 'before'): React.CSSProperties => {
    if (!settings.enablePriceColor) return {};
    const c = {
      main: settings.mainPriceColor,
      sale: settings.salePriceColor,
      before: settings.beforeSalePriceColor,
    }[k];
    return c ? { color: c } : {};
  };
  const pulse = pulseKey > 0 ? 'scale-pulse' : '';

  if (product.is_on_sale) {
    return (
      <div className='s-product-card-sale-price'>
        <h4
          key={pulseKey}
          className={pulse}
          style={styleFor('sale')}
          dangerouslySetInnerHTML={{
            __html: money(product.sale_price, settings.showDash),
          }}
        />
        <span
          style={styleFor('before')}
          dangerouslySetInnerHTML={{
            __html: money(product.regular_price, settings.showDash),
          }}
        />
      </div>
    );
  }
  if (product.starting_price) {
    return (
      <div className='s-product-card-starting-price'>
        <p style={styleFor('main')}>
          {salla()?.lang?.get?.('pages.products.starting_price', 'Starting at')}
        </p>
        <h4
          key={pulseKey}
          className={pulse}
          style={{ ...styleFor('main'), fontSize: '1.125rem' }}
          dangerouslySetInnerHTML={{
            __html: money(product.starting_price, settings.showDash),
          }}
        />
      </div>
    );
  }
  return (
    <h4
      key={pulseKey}
      className={`s-product-card-price ${pulse}`}
      style={{ fontSize: '1.125rem', ...styleFor('main') }}
      dangerouslySetInnerHTML={{
        __html: money(product.price, settings.showDash),
      }}
    />
  );
}

function CardRating({ product }: { product: ProductLike }) {
  if (!product.rating?.stars) return null;
  return (
    <div className='s-product-card-rating'>
      <i className='sicon-star2 before:text-orange-300' />
      <span>{product.rating.stars}</span>
    </div>
  );
}

function CardCountdown({ product }: { product: ProductLike }) {
  if (!product.discount_ends) return null;
  const d = new Date(Number(product.discount_ends) * 1000);
  const date = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
  return (
    <div className='w-full'>
      <salla-count-down digits='en' size='sm' date={date} />
    </div>
  );
}

function AddButton({
  product,
  style,
  label,
  outOfStock,
  donatingAmount,
}: {
  product: ProductLike;
  style: ButtonStyle;
  label: string;
  outOfStock: boolean;
  donatingAmount?: string | number;
}) {
  const status = outOfStock ? 'out' : product.status;
  const icon = product.type === 'booking' ? 'calendar-time' : 'add-to-cart';
  const iconShop = product.type === 'booking' ? 'calendar-time' : 'shopping';

  const common: any = {
    'product-id': product.id,
    'product-status': status,
    'product-type': product.type,
    width: 'wide',
    type: 'button', // Always button, form removed
    'loader-position': 'center',
    ...(donatingAmount != null ? { 'donating-amount': donatingAmount } : {}),
  };

  switch (style) {
    case 'clinder':
    case 'clinder1':
      return (
        <salla-add-product-button {...common} fill='outline'>
          <div className='clinder-btn-content pointer-events-none'>
            <span className='clinder-btn-label'>{label}</span>
            <i className={`clinder-btn-icon sicon-${icon}`} />
          </div>
        </salla-add-product-button>
      );
    case 'simple':
      return (
        <salla-add-product-button {...common} fill='outline'>
          <div className='flex items-center justify-center gap-1 pointer-events-none'>
            <i className={`text-lg sicon-${icon}`} />
          </div>
        </salla-add-product-button>
      );
    case 'modern':
    case 'modern1':
      return (
        <salla-add-product-button {...common} fill='outline'>
          <div className='modern-cart-btn-content flex items-center justify-center pointer-events-none'>
            <span className='modern-cart-btn-label'>{label}</span>
            <i className={`modern-cart-btn-icon text-base sicon-${iconShop}`} />
          </div>
        </salla-add-product-button>
      );
    case 'classic1':
      return (
        <salla-add-product-button
          {...common}
          fill='solid'
          className='s-product-card-btn !m-0 !rounded-none'
        >
          <div className='classic-cart-btn-content flex items-center justify-center pointer-events-none'>
            <span className='classic-cart-btn-label'>{label}</span>
            <i className={`classic-cart-btn-icon sicon-${iconShop}`} />
          </div>
        </salla-add-product-button>
      );
    default:
      return (
        <salla-add-product-button {...common} fill='outline'>
          <div className='classic-cart-btn-content flex items-center justify-center pointer-events-none'>
            <span className='classic-cart-btn-label'>{label}</span>
            <i className={`classic-cart-btn-icon sicon-${iconShop}`} />
          </div>
        </salla-add-product-button>
      );
  }
}

function CardDonation({
  product,
  amount,
  onChange,
}: {
  product: ProductLike;
  amount: string | number;
  onChange: (v: string) => void;
}) {
  const { t } = useTranslation();
  if (!product.donation) return null;
  return (
    <>
      <salla-progress-bar donation={JSON.stringify(product.donation)} />
      <div className='s-product-card-donation-input w-full px-3'>
        {product.donation.can_donate &&
          product.donation.custom_amount_enabled && (
            <>
              <label htmlFor={`donation-${product.id}`}>
                {t('pages.products.donation_amount', 'Donation amount')}{' '}
                <span>*</span>
              </label>
              <input
                type='text'
                id={`donation-${product.id}`}
                name='donating_amount'
                className='s-form-control'
                placeholder={t(
                  'pages.products.donation_amount',
                  'Donation amount',
                )}
                value={amount}
                onChange={(e) =>
                  onChange(e.target.value.replace(/[^\d.]/g, ''))
                }
              />
            </>
          )}
      </div>
    </>
  );
}

/* ─── Main ProductCard ─────────────────────────────────────────────────── */
interface ProductCardProps {
  product: ProductLike;
  fullImage?: boolean;
  videoUrl?: string;
  sectionId?: string;
  [k: string]: any;
}

export function ProductCard({
  product: initialProduct,
  fullImage,
  videoUrl,
  sectionId,
}: ProductCardProps) {
  ensureTranslations();

  const { theme } = useTwilight();
  const settings = useMemo(
    () => parseCardSettings(theme?.settings as Record<string, any>),
    [theme?.settings],
  );
  const addLabel = useAddButtonLabel(initialProduct);

  const [productDetail, setProductDetail] = useState<ProductLike | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [quickViewData, setQuickViewData] = useState<ProductLike | null>(null);

  const product = productDetail || initialProduct;
  const secondaryImage = isHovered ? productDetail?.images?.[1]?.url : null;

  const fetchDetail = useCallback(async () => {
    if (productDetail) return;
    try {
      const res = await productApi.find(String(initialProduct.id));
      if (res) setProductDetail(res);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Failed to fetch product details:', e);
    }
  }, [initialProduct.id, productDetail]);

  const computedVideo =
    videoUrl || getSectionVideoUrl(sectionId, product.id) || undefined;
  const heightToUse = computedVideo
    ? getSectionVideoHeight(sectionId, settings.videoHeight)
    : settings.imageHeight;

  const openQuickView = useCallback(async () => {
    try {
      const res = await productApi.find(String(product.id));
      if (res) {
        setQuickViewData(res);
        setQuickViewOpen(true);
      }
    } catch {
      salla()?.notify?.error?.(
        salla()?.lang?.get?.(
          'common.error_loading_product_details',
          'An error occurred while loading product details.',
        ),
      );
    }
  }, [product.id]);

  const btnStyle = settings.buttonStyle;
  const label = product.add_to_cart_label || addLabel();
  const outOfStock = !!product.is_out_of_stock;
  const [donatingAmount, setDonatingAmount] = useState<string | number>('');

  const rootClass = [
    's-product-card-entry',
    'group',
    'overflow-hidden',
    'relative',
    'scroll-slide-bottom-up',
    !fullImage ? 's-product-card-vertical' : 's-product-card-full-image',
    !fullImage && settings.fitType ? 's-product-card-fit-height' : '',
    product.donation ? 's-product-card-donation' : '',
    outOfStock ? 's-product-card-out-of-stock' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const customStyles: React.CSSProperties & Record<string, string> = {};
  if (settings.colorChangeEnabled) {
    if (settings.btnBg) customStyles['--product-card-btn-bg'] = settings.btnBg;
    if (settings.btnTxt)
      customStyles['--product-card-btn-txt'] = settings.btnTxt;
  }

  return (
    <>
      <div
        id={`product-${product.id}`}
        className={rootClass}
        style={customStyles}
        onMouseEnter={() => {
          setIsHovered(true);
          fetchDetail();
        }}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className='relative'>
          <CardImage
            product={product}
            settings={settings}
            videoUrl={computedVideo}
            fullImage={fullImage}
            heightToUse={heightToUse}
            isHovered={isHovered}
            secondaryImage={secondaryImage}
          />
          <CardActions
            product={product}
            settings={settings}
            onQuickView={openQuickView}
          />

          {(btnStyle === 'clinder' || btnStyle === 'clinder1') && (
            <>
              <div
                className={`absolute bottom-7 left-0 right-0 z-2 w-full flex items-center justify-center mb-2 ${btnStyle === 'clinder1' ? 'hidden md:flex' : ''}`}
              >
                <div
                  className={`clinder-style-add-cart-wrapper ${btnStyle === 'clinder1' ? 'clinder1-hidden' : ''} flex items-center justify-center`}
                >
                  <AddButton
                    product={product}
                    style={btnStyle}
                    label={label}
                    outOfStock={outOfStock}
                    donatingAmount={
                      product.donation?.can_donate ? donatingAmount : undefined
                    }
                  />
                </div>
              </div>
              {btnStyle === 'clinder1' && (
                <div className='absolute bottom-7 left-0 right-0 z-2 w-full flex md:hidden items-center justify-center mb-2'>
                  <div className='clinder-style-add-cart-wrapper flex items-center justify-center'>
                    <AddButton
                      product={product}
                      style='clinder1'
                      label={label}
                      outOfStock={outOfStock}
                      donatingAmount={
                        product.donation?.can_donate
                          ? donatingAmount
                          : undefined
                      }
                    />
                  </div>
                </div>
              )}
            </>
          )}

          <div className='absolute bottom-0 left-0 right-0 z-2'>
            <div className='flex flex-col items-start justify-center'>
              {btnStyle === 'simple' && (
                <div className='simple-add-product-btn-wrapper'>
                  <AddButton
                    product={product}
                    style='simple'
                    label={label}
                    outOfStock={outOfStock}
                    donatingAmount={
                      product.donation?.can_donate ? donatingAmount : undefined
                    }
                  />
                </div>
              )}
              {settings.enableAdBar && (
                <div className='w-full'>
                  <ProductAdBar product={product} />
                </div>
              )}
              {(btnStyle === 'modern' || btnStyle === 'modern1') && (
                <div
                  className={`modern-style-add-cart-wrapper ${btnStyle === 'modern1' ? 'modern1-hidden' : ''} flex flex-col w-full`}
                >
                  <AddButton
                    product={product}
                    style={btnStyle}
                    label={label}
                    outOfStock={outOfStock}
                    donatingAmount={
                      product.donation?.can_donate ? donatingAmount : undefined
                    }
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        <div
          className={`s-product-card-content !p-0 relative z-2 bg-[inherit] ${btnStyle === 'classic1' ? 'md:transition-transform md:duration-300 md:ease-in-out md:group-hover:-translate-y-[38px]' : ''}`}
        >
          <div className='flex flex-col justify-center items-center p-3'>
            <div className='s-product-card-content-main flex justify-center items-center flex-col pt-1'>
              <h3 className='s-product-card-content-title text-center'>
                <a
                  href={product.url}
                  style={
                    settings.enableTitleColor && settings.titleColor
                      ? { color: settings.titleColor }
                      : undefined
                  }
                >
                  {product.name}
                </a>
              </h3>
              {settings.enableSubtitle && product.subtitle && (
                <p
                  className='s-product-card-content-subtitle opacity-80'
                  style={
                    settings.enableSubtitleColor && settings.subtitleColor
                      ? { color: settings.subtitleColor }
                      : undefined
                  }
                >
                  {product.subtitle}
                </p>
              )}
            </div>

            {product.donation && !fullImage && (
              <CardDonation
                product={product}
                amount={donatingAmount}
                onChange={setDonatingAmount}
              />
            )}

            <div className='s-product-card-content-sub flex !justify-center items-center !mb-0'>
              {product.donation?.can_donate ? null : (
                <CardPrice product={product} settings={settings} pulseKey={0} />
              )}
              <CardRating product={product} />
            </div>

            {product.discount_ends && settings.enableCountDown && (
              <CardCountdown product={product} />
            )}

            {settings.enablePromoCarousel && (
              <div className='w-full'>
                <PromoRotator product={product} />
              </div>
            )}
          </div>

          {btnStyle === 'classic1' && (
            <>
              <div className='classic-one-footer classic-one hidden md:block absolute top-full left-0 w-full p-0 m-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[inherit]'>
                <AddButton
                  product={product}
                  style='classic1'
                  label={label}
                  outOfStock={outOfStock}
                  donatingAmount={
                    product.donation?.can_donate ? donatingAmount : undefined
                  }
                />
              </div>
              <div className='block md:hidden s-product-card-content-footer'>
                <AddButton
                  product={product}
                  style='classic1'
                  label={label}
                  outOfStock={outOfStock}
                  donatingAmount={
                    product.donation?.can_donate ? donatingAmount : undefined
                  }
                />
              </div>
            </>
          )}

          {btnStyle === 'classic' && (
            <div className='s-product-card-content-footer classic'>
              <AddButton
                product={product}
                style='classic'
                label={label}
                outOfStock={outOfStock}
                donatingAmount={
                  product.donation?.can_donate ? donatingAmount : undefined
                }
              />
            </div>
          )}
        </div>
      </div>

      {quickViewOpen && quickViewData && (
        <QuickView
          product={quickViewData}
          onClose={() => {
            setQuickViewOpen(false);
            setQuickViewData(null);
          }}
        />
      )}
    </>
  );
}

export default ProductCard;
