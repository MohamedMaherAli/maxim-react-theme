import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { menu } from '@salla.sa/twilight-theme-engine/api/menu';
import { product } from '@salla.sa/twilight-theme-engine/api/product';
import type { MenuItem } from '@salla.sa/twilight-theme-engine/types';
import { ProductCard } from '../product/ProductCard';
import {
  MORE_MENU_ATTR,
  MORE_MENU_ID,
  menuProductIds,
  panelColumns,
  pruneUntitled,
} from '../../lib/menuOverflow';

/** Layout effects measure before paint; on the server there is nothing to measure. */
const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

const NO_ITEMS: MenuItem[] = [];

const preventJump = (event: MouseEvent<HTMLAnchorElement>) =>
  event.preventDefault();

/**
 * The default layout's main menu (`lg+`).
 *
 * We removed the complex OneLineMenu measurement logic here because it was
 * conflicting with the theme's CSS (forcing display: none). This version uses
 * standard flex-wrap and Tailwind to render reliably.
 */
export function HeaderMainMenu() {
  const { data: rawItems = NO_ITEMS } = useQuery(menu.queries.header());
  const items = useMemo(() => pruneUntitled(rawItems), [rawItems]);

  if (!items.length) return null;

  return (
    <ul
      className='main-menu flex flex-wrap items-center gap-6'
      style={{ color: 'var(--menu-links-color-final)' }}
    >
      <MenuItems items={items} root />
    </ul>
  );
}

function MenuItems({ items, root }: { items: MenuItem[]; root: boolean }) {
  return (
    <>
      {items.map((item) => (
        <MenuEntry
          key={`${String(item.id)}-${item.url}`}
          item={item}
          root={root}
        />
      ))}
    </>
  );
}

function MenuEntry({ item, root }: { item: MenuItem; root: boolean }) {
  const children = item.children ?? [];
  const hasChildren = children.length > 0;
  const productIds = hasChildren ? menuProductIds(item) : [];
  const isMega = productIds.length > 0;
  const isMore = item.id === MORE_MENU_ID;
  const [opened, setOpened] = useState(false);
  const [placement, setPlacement] = useState<NestedPlacement>(END_PLACEMENT);
  const [shift, setShift] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const naturalWidth = useRef(0);
  const columns = panelColumns(children.length);

  const onOpen = (event: { currentTarget: HTMLLIElement }) => {
    if (isMega) setOpened(true);
    if (!root && panelRef.current) {
      if (placement.maxWidth === undefined)
        naturalWidth.current = panelRef.current.offsetWidth;
      setPlacement(placeNested(event.currentTarget, naturalWidth.current));
    }
    if (root && !isMega && panelRef.current) {
      setShift(shiftIntoView(panelRef.current, shift));
    }
  };

  const className = [
    root ? 's-menu-root-level' : 's-menu-non-root-level',
    'relative group', // Added relative & group so Tailwind can handle the dropdown visibility
    hasChildren && 's-menu-has-children',
    isMega && 's-menu-mega-menu',
    placement.start && 's-menu-opens-start',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <li
      className={className}
      {...(isMore ? { [MORE_MENU_ATTR]: 'true' } : {})}
      {...(hasChildren ? { onMouseEnter: onOpen, onFocus: onOpen } : {})}
    >
      {isMore ? (
        <a
          href='#'
          role='button'
          aria-haspopup='true'
          onClick={preventJump}
          className='flex items-center gap-1 cursor-pointer'
          style={{ color: root ? 'var(--menu-links-color-final)' : undefined }}
        >
          <span>{item.title}</span>
        </a>
      ) : (
        <Link
          to={item.url}
          className='flex items-center gap-1'
          style={{ color: root ? 'var(--menu-links-color-final)' : undefined }}
          {...(item.target && item.target !== '_self'
            ? { target: item.target, rel: 'noopener noreferrer' }
            : {})}
        >
          <span>{item.title}</span>
        </Link>
      )}
      {hasChildren && (
        <div
          ref={panelRef}
          // FIX: Added 'hidden group-hover:block' so the submenu hides by default and shows on hover
          className={`s-menu-sub-menu absolute top-full left-0 z-[100] hidden group-hover:block min-w-[220px] bg-white shadow-xl rounded-md border border-gray-100 p-4 ${isMega && columns > 1 ? ' is-stacked' : ''}`}
          style={
            {
              ...(shift ? { '--panel-shift': `${shift}px` } : {}),
              ...(placement.maxWidth !== undefined
                ? { '--panel-max': `${placement.maxWidth}px` }
                : {}),
            } as CSSProperties
          }
          {...(placement.maxWidth !== undefined
            ? { 'data-capped': 'true' }
            : {})}
        >
          <ul
            // FIX: Using standard flex/grid instead of relying on missing SCSS classes
            className={
              columns > 1 ? 's-menu-columns grid gap-2' : 'flex flex-col gap-2'
            }
            {...(columns > 1
              ? {
                  style: {
                    '--menu-columns': columns,
                    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                  } as CSSProperties,
                }
              : {})}
          >
            <MenuItems items={children} root={false} />
          </ul>
          {isMega && opened && <MegaProducts ids={productIds} />}
        </div>
      )}
    </li>
  );
}

const VIEWPORT_MARGIN = 8;

interface NestedPlacement {
  start: boolean;
  maxWidth?: number;
}

const END_PLACEMENT: NestedPlacement = { start: false };

function placeNested(row: HTMLElement, width: number): NestedPlacement {
  const rect = row.getBoundingClientRect();
  const rtl = getComputedStyle(row).direction === 'rtl';
  const left = rect.left - VIEWPORT_MARGIN;
  const right = window.innerWidth - rect.right - VIEWPORT_MARGIN;
  const roomEnd = rtl ? left : right;
  const roomStart = rtl ? right : left;
  if (roomEnd >= width) return END_PLACEMENT;
  if (roomStart >= width) return { start: true };
  const start = roomStart > roomEnd;
  return {
    start,
    maxWidth: Math.max(0, Math.floor(start ? roomStart : roomEnd)),
  };
}

function shiftIntoView(panel: HTMLElement, current: number): number {
  const rect = panel.getBoundingClientRect();
  const left = rect.left - current;
  const right = left + rect.width;
  const max = window.innerWidth - VIEWPORT_MARGIN;
  let next = 0;
  if (right > max) next = max - right;
  if (left + next < VIEWPORT_MARGIN) next = VIEWPORT_MARGIN - left;
  return Math.round(next);
}

const PRODUCTS_BOTTOM_GAP = 32;
const PRODUCTS_MIN_HEIGHT = 160;

function MegaProducts({ ids }: { ids: number[] }) {
  const { data } = useQuery(
    product.queries.list({
      source: 'selected',
      sourceValue: ids,
      perPage: ids.length,
    }),
  );
  const products = data?.items ?? [];
  const ref = useRef<HTMLDivElement>(null);
  const [maxHeight, setMaxHeight] = useState<number>();

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () =>
      setMaxHeight(
        Math.max(
          PRODUCTS_MIN_HEIGHT,
          Math.floor(
            window.innerHeight -
              el.getBoundingClientRect().top -
              PRODUCTS_BOTTOM_GAP,
          ),
        ),
      );
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [products.length]);

  if (!products.length) return null;
  return (
    <div
      ref={ref}
      className='s-menu-products-wrapper'
      {...(maxHeight ? { style: { maxHeight } } : {})}
    >
      <div className='s-products-list-wrapper s-products-list-vertical-cards'>
        {products.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </div>
  );
}
