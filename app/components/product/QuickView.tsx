import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { useWishlist } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import {
  salla,
  money,
  useOptionsConversion,
  type ProductLike,
} from './ProductCard';

function QVAvailability({ product }: { product: ProductLike }) {
  const { t } = useTranslation();
  const out = !!product.is_out_of_stock;
  const color = out ? '#B20B0E' : '#38AE04';

  return (
    <div className='availability-container flex items-center gap-1'>
      <svg width='20' height='20' viewBox='0 0 24 24' fill='none'>
        <path
          d='M13.2485 2.51855L14.6187 3.8786C14.9548 4.2095 15.4067 4.39604 15.8784 4.39856H17.7986C18.2716 4.39855 18.7254 4.58578 19.0608 4.91931C19.3962 5.25284 19.586 5.70559 19.5886 6.17859V8.10858C19.5937 8.57683 19.7801 9.02487 20.1086 9.35858L21.4685 10.7286C21.6354 10.8932 21.7679 11.0894 21.8584 11.3057C21.9488 11.522 21.9954 11.7541 21.9954 11.9886C21.9954 12.223 21.9488 12.4551 21.8584 12.6714C21.7679 12.8877 21.6354 13.0839 21.4685 13.2486L20.1086 14.6186C19.7804 14.9565 19.5943 15.4075 19.5886 15.8786V17.7986C19.5886 18.2733 19.3999 18.7286 19.0642 19.0643C18.7285 19.4 18.2733 19.5886 17.7986 19.5886H15.8784C15.4067 19.5911 14.9548 19.7777 14.6187 20.1086L13.2485 21.4686C13.0839 21.6355 12.8877 21.768 12.6714 21.8585C12.4551 21.9489 12.223 21.9955 11.9885 21.9955C11.7541 21.9955 11.522 21.9489 11.3057 21.8585C11.0894 21.768 10.8932 21.6355 10.7285 21.4686L9.36865 20.1086C9.03246 19.7777 8.58036 19.5911 8.10864 19.5886H6.17847C5.70546 19.5859 5.25272 19.3962 4.91919 19.0608C4.58566 18.7254 4.39843 18.2716 4.39844 17.7986V15.8786C4.39698 15.4067 4.21022 14.9542 3.87842 14.6186L2.51855 13.2486C2.18635 12.9134 2 12.4605 2 11.9886C2 11.5166 2.18635 11.0638 2.51855 10.7286L3.87842 9.35858C4.21055 9.02729 4.3976 8.57769 4.39844 8.10858V6.17859C4.39844 5.7065 4.58611 5.25374 4.91992 4.91992C5.25374 4.58611 5.70638 4.39856 6.17847 4.39856H8.10864C8.58036 4.39604 9.03246 4.2095 9.36865 3.8786L10.7285 2.51855C11.0637 2.18635 11.5166 2 11.9885 2C12.4605 2 12.9133 2.18635 13.2485 2.51855V2.51855Z'
          stroke={color}
          strokeWidth={1.5}
          strokeMiterlimit={10}
        />
        {out ? (
          <>
            <path
              d='M15.9883 16.0088L7.98828 8.00879'
              stroke={color}
              strokeWidth={1.5}
            />
            <path
              d='M7.98828 16.0088L15.9883 8.00879'
              stroke={color}
              strokeWidth={1.5}
            />
          </>
        ) : (
          <path
            d='M15.9883 9.50879L10.8683 14.5088L7.98828 11.7488'
            stroke={color}
            strokeWidth={1.5}
          />
        )}
      </svg>
      <span className='font-bold text-sm' style={{ color }}>
        {out
          ? t('common.viewproduct.unavailable', 'Unavailable')
          : t('common.viewproduct.available', 'Available')}
      </span>
    </div>
  );
}

interface QuickViewProps {
  product: ProductLike;
  onClose: () => void;
}

export function QuickView({ product: initial, onClose }: QuickViewProps) {
  const { t } = useTranslation();
  const wishlist = useWishlist();

  const [product, setProduct] = useState<ProductLike>(initial);
  const [qty, setQty] = useState(1);
  const [desktop, setDesktop] = useState(() => window.innerWidth >= 768);

  const formRef = useRef<HTMLFormElement>(null);
  const optionsRef = useRef<HTMLElement>(null);

  const singleEnabled = !!(window as any)
    .product_page_options_single_value_change;
  const multiEnabled = !!(window as any)
    .product_page_options_multi_value_change;
  useOptionsConversion(optionsRef, singleEnabled || multiEnabled, [product.id]);

  useEffect(() => {
    document.body.classList.add('athena-modal-open');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('athena-modal-open');
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  useEffect(() => {
    const onResize = () => {
      const isDesktop = window.innerWidth >= 768;
      if (isDesktop !== desktop) {
        setDesktop(isDesktop);
        onClose();
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [desktop, onClose]);

  useEffect(() => {
    (window as any).refreshFsLightbox?.();
    (window as any).app?.initiateCollapse?.();
  }, []);

  const refreshPrice = useCallback(async () => {
    if (!formRef.current) return;
    try {
      if (!salla()?.product?.getPrice) return;
      const res = await salla().product.getPrice(new FormData(formRef.current));
      if (res?.data) {
        const d = res.data;
        setProduct((p) => ({
          ...p,
          price: d.price,
          regular_price: d.regular_price,
          is_on_sale: !!d.has_sale_price,
          starting_price: false,
        }));
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('QuickView: price refresh failed', e);
    }
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    salla()?.form?.onSubmit?.('cart.addItem', e.nativeEvent);
  }, []);

  const priceHTML = product.is_on_sale ? (
    <div className='flex whitespace-nowrap price-wrapper gap-4 items-center'>
      <div className='price_is_on_sale space-x-2 rtl:space-x-reverse whitespace-nowrap'>
        <h2
          className='total-price text-black font-black text-xl inline-block'
          dangerouslySetInnerHTML={{
            __html: money((product.sale_price || 0) * qty),
          }}
        />
        <span
          className='before-price text-gray-500 line-through'
          dangerouslySetInnerHTML={{
            __html: money((product.regular_price || 0) * qty),
          }}
        />
      </div>
    </div>
  ) : (
    <div className='flex whitespace-nowrap price-wrapper gap-4 items-center'>
      <div className='starting-or-normal-price gap-4 flex'>
        {product.starting_price && (
          <span className='starting-price-title text-sm text-gray-500'>
            {salla()?.lang?.get?.(
              'pages.products.starting_price',
              'Starting at',
            )}
          </span>
        )}
        <h2
          className='total-price font-bold text-xl inline-block'
          dangerouslySetInnerHTML={{
            __html: money(
              ((product.starting_price || product.price || 0) as number) * qty,
            ),
          }}
        />
      </div>
    </div>
  );

  const images = useMemo(() => product.images || [], [product.images]);
  const amount = (product.base_currency_price?.amount || 0) * qty;
  const addLabel =
    product.add_to_cart_label || t('pages.cart.add_to_cart', 'Add to cart');
  const showCountdown = !!(window as any).show_count_down_sale_product_page;

  const overlayClass = desktop
    ? 'product-modal-viewer athena-modal-overlay open'
    : 'athena-drawer-overlay open';
  const contentClass = desktop
    ? 'athena-modal-content flex p-12 gap-4'
    : 'athena-drawer-content flex flex-col';

  return createPortal(
    <div
      className={overlayClass}
      id={`${desktop ? 'modal' : 'drawer'}-${product.id}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={contentClass}>
        <div className={desktop ? 'w-1/2 h-full' : 'w-full px-4'}>
          <salla-slider
            id={`product-slider-${product.id}`}
            show-controls={images.length > 1}
            type='carousel'
            className={desktop ? 'w-full h-full' : 'w-full h-[250px]'}
          >
            <div slot='items'>
              {images.map((image: any, i: number) => {
                const vUrl = Array.isArray(image.video_url)
                  ? image.video_url[0]
                  : image.video_url;
                return (
                  <a
                    key={image.id || i}
                    data-fslightbox={`product_gallery_${product.id}`}
                    data-img-id={image.id}
                    data-slid-index={i}
                    data-video-src={vUrl || undefined}
                    data-caption={image.alt}
                    data-infinite='false'
                    data-type={vUrl ? 'youtube' : 'image'}
                    href={vUrl || image.url}
                    aria-label={product.name}
                    className={`swiper-slide magnify-wrapper homeslider__slide ${vUrl ? 'video-entry' : ''} block w-full h-full`}
                  >
                    <img
                      id={image.id}
                      src={image.url}
                      alt={image.alt}
                      className='h-full w-full object-contain'
                    />
                  </a>
                );
              })}
            </div>
          </salla-slider>
        </div>

        <div
          className={
            desktop
              ? 'w-1/2 flex flex-col overflow-x-hidden overflow-y-auto'
              : 'flex flex-col overflow-x-hidden overflow-y-auto px-4 pb-24'
          }
        >
          {product.brand?.name && (
            <div className='product-brand mb-5 w-12 flex gap-2 items-center'>
              <img
                className='max-h-full object-contain'
                src={product.brand.logo}
                alt=''
              />
            </div>
          )}
          <h1 className='text-xl md:text-2xl leading-10 font-bold mb-2.5 text-gray-800'>
            {product.name}
          </h1>
          {product.subtitle && (
            <h2 className='text-sm text-gray-500 mb-2.5'>{product.subtitle}</h2>
          )}

          <div className='side-socials flex rtl:space-x-reverse space-x-3 mb-2.5'>
            <salla-button
              className='btn--wishlist'
              data-id={product.id}
              shape='icon'
              fill='outline'
              color='light'
              onClick={() => wishlist.toggle(Number(product.id))}
            >
              <i className='sicon-heart' />
            </salla-button>
            <salla-social-share className='inline-flex' />
          </div>

          <div className='flex justify-start mb-2.5'>{priceHTML}</div>

          {showCountdown && (
            <div className='mb-2.5 flex justify-start'>
              <sale-count-down
                product-page=''
                product={JSON.stringify({
                  is_on_sale: product.is_on_sale,
                  discount_ends: product.discount_ends || null,
                })}
              />
            </div>
          )}

          <div className='mb-2.5'>
            <QVAvailability product={product} />
          </div>

          {product.tags?.length ? (
            <div className='mb-2.5'>
              {product.tags.map((tag, i) => (
                <span key={i} className='text-gray-500 underline text-sm ml-2'>
                  {tag.name}
                </span>
              ))}
            </div>
          ) : null}

          <div className='product__description p-2 px-5 sm:p-1 leading-7 mb-2.5'>
            <article
              className='article--main pb-1'
              dangerouslySetInnerHTML={{
                __html: (product.description || '').replace(/&nbsp;/g, '\n'),
              }}
            />
          </div>

          <salla-installment price={product.price} />

          <form
            ref={formRef}
            className='form product-form'
            encType='multipart/form-data'
            method='post'
            onSubmit={handleSubmit}
            onChange={refreshPrice}
            id={`form-${product.id}`}
          >
            <input type='hidden' name='id' value={product.id} />
            {product.options?.length ? (
              <salla-product-options
                ref={optionsRef as any}
                product-id={String(product.id)}
              />
            ) : null}

            <section className='sticky-product-bar bg-white p-5 rounded-md rounded-b-none'>
              {product.is_hidden_quantity || product.type === 'booking' ? (
                <input type='hidden' value='1' name='quantity' />
              ) : (
                <div className='sticky-product-bar__quantity center-between mb-5'>
                  <label className='form-label font-bold'>
                    {t('pages.products.quantity', 'Quantity')}
                  </label>
                  <salla-quantity-input
                    max={product.max_quantity}
                    value={qty}
                    name='quantity'
                    className='border-gray-200 flex justify-end'
                    onQuantityChange={(e: any) =>
                      setQty(Number(e.detail?.quantity) || 1)
                    }
                    onChange={(e: any) => setQty(Number(e.target.value) || 1)}
                  />
                </div>
              )}

              <salla-add-product-button
                {...(product.can_quick_buy ? { 'quick-buy': '' } : {})}
                {...(product.is_require_shipping
                  ? { 'required-shipping': '' }
                  : {})}
                {...(product.has_preorder_campaign
                  ? { 'has-pre-order': '' }
                  : {})}
                amount={amount}
                className='mt-5 w-full sticky-product-bar__btn'
                product-status={product.status}
                product-type={product.type}
                product-id={product.id}
                loader-position='end'
                type='submit'
                width='wide'
              >
                {addLabel}
              </salla-add-product-button>
            </section>
          </form>
        </div>

        <button
          type='button'
          className='js-close-quickview absolute top-4 right-4 z-50'
          onClick={onClose}
          aria-label='Close'
        >
          <div className='bg-white p-1 shadow-md flex items-center justify-center'>
            <svg
              className='h-4 w-4'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={1.5}
                d='M6 18L18 6'
              />
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={1.5}
                d='M6 6l12 12'
              />
            </svg>
          </div>
        </button>
      </div>
    </div>,
    document.body,
  );
}

export default QuickView;
