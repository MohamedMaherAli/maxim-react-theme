import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { SallaSearch } from '@salla.sa/twilight-components-react/search';
import { SallaUserMenu } from '@salla.sa/twilight-components-react/user-menu';
import { SallaCartSummary } from '@salla.sa/twilight-components-react/cart-summary';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { useUser } from '@salla.sa/twilight-theme-engine/hooks/useUser';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { PageAdvertisements } from '@salla.sa/twilight-theme-engine/layout';
import { HOME_ROUTE_ID, PRODUCT_ROUTE_ID } from '../../lib/routeIds';
import { HeaderMainMenu } from './HeaderMainMenu';
import { HeaderNav } from './HeaderNav';
import { HeaderTopnav } from './HeaderTopnav';
import { HeaderAdBar, type MaximAdItem } from './HeaderAdBar';
import {
  MaximCartIcon,
  MaximSearchIcon,
  MaximUserIcon,
} from './MaximHeaderIcons';

const openSearch = () => window.salla?.event?.dispatch('search::open');
const openLogin = () => window.salla?.event?.dispatch('login::open');

const AD_BAR_HEIGHT = '37px';

type NavbarStyle =
  | 'classic_menu_logo_side'
  | 'classic_center_menu'
  | 'classic_burger_menu'
  | 'classic_center_menu_logo';

function toBool(value: unknown, fallback = false): boolean {
  if (value === undefined || value === null) return fallback;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const lower = value.toLowerCase().trim();
    if (lower === 'true' || lower === '1') return true;
    if (lower === 'false' || lower === '0' || lower === '') return false;
  }
  if (typeof value === 'number') return value !== 0;
  return Boolean(value);
}

function toStr(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim() !== '' ? value : fallback;
}

function toNum(value: unknown, fallback: number | null = null): number | null {
  if (value === undefined || value === null || value === '') return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseMaximHeaderSettings(rawSettings?: Record<string, unknown>) {
  const s = rawSettings ?? {};
  const rawStyle = toStr(
    s.header_style_settings_navbar_style,
    'classic_menu_logo_side',
  );
  const navbarStyle: NavbarStyle = (
    [
      'classic_menu_logo_side',
      'classic_center_menu',
      'classic_burger_menu',
      'classic_center_menu_logo',
    ].includes(rawStyle)
      ? rawStyle
      : 'classic_menu_logo_side'
  ) as NavbarStyle;

  const isSticky = toBool(s.header_style_settings_is_sticky, false);
  const isStickyHideView = toBool(
    s.header_style_settings_sticky_hide_view,
    false,
  );
  const isOverlay = toBool(s.header_style_settings_is_overlay, false);

  const navbarBgColor = toStr(s.header_style_settings_navbar_color, '#ffffff');
  const stickyNavbarBgColor = toStr(
    s.header_style_settings_sticky_color,
    '#004956',
  );
  const isNavStickyBlurry = toBool(
    s.header_style_settings_sticky_color_blurry,
    false,
  );

  const menuLinksColor = toStr(
    s.header_style_settings_menu_links_color,
    '#000000',
  );
  const menuLinksColorOverlay = toStr(
    s.header_style_settings_menu_links_color_overlay,
    menuLinksColor,
  );

  const isTopNavEnabled = toBool(s.header_style_settings_is_top_nav, false);
  const isLangBtnEnabled = toBool(
    s.header_style_settings_is_top_nav_lang,
    true,
  );
  const isCurrBtnEnabled = toBool(
    s.header_style_settings_is_top_nav_curr,
    true,
  );
  const isPhoneBtnEnabled = toBool(
    s.header_style_settings_is_top_nav_phone,
    true,
  );
  const isPagesEnabled = toBool(s.header_style_settings_is_top_nav_pages, true);

  const isLogoOptionsEnabled = toBool(
    s.header_style_settings_logo_options,
    false,
  );
  const mainPageLogo = toStr(s.header_style_settings_navbar_main_logo, '');
  const otherPagesLogo = toStr(
    s.header_style_settings_navba_logo ?? s.header_style_settings_navbar_logo,
    '',
  );
  const stickyLogo = toStr(s.header_style_settings_navbar_sticky_logo, '');
  const overlayHoverLogo = toStr(
    s.header_style_settings_navbar_overlay_hover_logo,
    '',
  );
  const logoSizeMaxHeight = toNum(
    s.header_style_settings_logo_size_max_height,
    null,
  );
  const logoSizeMaxWidth = toNum(
    s.header_style_settings_logo_size_max_width,
    null,
  );

  const viewAdBar = toBool(s.header_style_settings_is_ad_bar, false);
  const isAdBarSticky = toBool(s.header_style_settings_is_ad_bar_sticky, false);
  const adBarAds = Array.isArray(s.header_style_settings_navbar_ads)
    ? (s.header_style_settings_navbar_ads as MaximAdItem[])
    : [];
  const adBarBgColor = toStr(
    s.header_style_settings_navbar_ads_bg_color,
    '#000000',
  );
  const showAdBarCloseButton = toBool(
    s.header_style_settings_ad_bar_close_btn_enabled,
    false,
  );

  const isOverlayBlurry = toBool(s.header_style_settings_overlay_blurry, false);
  const isOverlayHoverEnabled = toBool(
    s.header_style_settings_overlay_hover_enabled,
    false,
  );
  const overlayHoverBg = toStr(
    s.header_style_settings_overlay_hover_bg,
    'transparent',
  );
  const rawOpacity =
    toNum(s.header_style_settings_overlay_hover_bg_opacity, 50) ?? 50;
  const overlayHoverBgOpacity = rawOpacity !== 0 ? rawOpacity / 100 : 0;
  const overlayHoverTxtColor = toStr(
    s.header_style_settings_overlay_hover_txt_color,
    menuLinksColorOverlay,
  );

  return {
    navbarStyle,
    isSticky,
    isStickyHideView,
    isOverlay,
    navbarBgColor,
    stickyNavbarBgColor,
    isNavStickyBlurry,
    menuLinksColor,
    menuLinksColorOverlay,
    isTopNavEnabled,
    isLangBtnEnabled,
    isCurrBtnEnabled,
    isPhoneBtnEnabled,
    isPagesEnabled,
    isLogoOptionsEnabled,
    mainPageLogo,
    otherPagesLogo,
    stickyLogo,
    overlayHoverLogo,
    logoSizeMaxHeight,
    logoSizeMaxWidth,
    viewAdBar,
    isAdBarSticky,
    adBarAds,
    adBarBgColor,
    showAdBarCloseButton,
    isOverlayBlurry,
    isOverlayHoverEnabled,
    overlayHoverBg,
    overlayHoverBgOpacity,
    overlayHoverTxtColor,
  };
}

interface BrandLogoProps {
  className?: string;
  storeUrl: string;
  storeName: string;
  isHomePage: boolean;
  normalLogoSrc?: string;
  showStickyLogo: boolean;
  stickyLogoSrc: string;
  showOverlayHoverLogo: boolean;
  overlayHoverLogoSrc: string;
  imgStyle?: CSSProperties;
}

function BrandLogo({
  className = '',
  storeUrl,
  storeName,
  isHomePage,
  normalLogoSrc,
  showStickyLogo,
  stickyLogoSrc,
  showOverlayHoverLogo,
  overlayHoverLogoSrc,
  imgStyle,
}: BrandLogoProps) {
  const HeadingTag = isHomePage ? 'h1' : 'h2';

  return (
    <a className={`navbar-brand ${className}`.trim()} href={storeUrl}>
      {normalLogoSrc && (
        <img
          className='normal-logo'
          fetchPriority='high'
          width='100%'
          height='100%'
          loading='eager'
          src={normalLogoSrc}
          alt={`${storeName} logo`}
          style={imgStyle}
        />
      )}
      {showStickyLogo && (
        <img
          className='sticky-logo'
          fetchPriority='high'
          width='100%'
          height='100%'
          loading='eager'
          src={stickyLogoSrc}
          alt={`${storeName} logo`}
          style={imgStyle}
        />
      )}
      {showOverlayHoverLogo && (
        <img
          className='overlay-hover-logo'
          fetchPriority='high'
          width='100%'
          height='100%'
          loading='eager'
          src={overlayHoverLogoSrc}
          alt={`${storeName} logo`}
          style={imgStyle}
        />
      )}
      <HeadingTag className='sr-only'>{storeName}</HeadingTag>
    </a>
  );
}

function HamburgerTrigger({
  onClick,
  stickyOnly = false,
  className = '',
  label,
}: {
  onClick: () => void;
  stickyOnly?: boolean;
  className?: string;
  label: string;
}) {
  return (
    <button
      type='button'
      onClick={onClick}
      aria-label={label}
      className={`mburger mburger--collapse leading-none hamburger-menu-button ${
        stickyOnly ? 'hamburger-sticky ' : ''
      }${className}`.trim()}
    >
      <span className='hamburger-line' />
      <span className='hamburger-line' />
      <span className='hamburger-line' />
    </button>
  );
}

function HeaderActions({
  showSearch = true,
  searchLabel,
  isLoggedIn,
}: {
  showSearch?: boolean;
  searchLabel: string;
  isLoggedIn: boolean;
}) {
  return (
    <>
      {showSearch && (
        <button
          type='button'
          onClick={openSearch}
          aria-label={searchLabel}
          className='flex items-center justify-center transition-all duration-300'
          style={{ color: 'var(--menu-links-color-final)' }}
        >
          <MaximSearchIcon />
        </button>
      )}

      {!isLoggedIn ? (
        <button
          type='button'
          className='s-user-menu-login-btn flex items-center justify-center'
          onClick={openLogin}
          aria-label='Login'
          style={{ color: 'var(--menu-links-color-final)' }}
        >
          <MaximUserIcon />
        </button>
      ) : (
        <SallaUserMenu avatarOnly showHeader showTrigger relativeDropdown />
      )}

      <SallaCartSummary
        className='cart-button-trigger rtl:ml-[unset] flex items-center'
        showCartLabel={false}
      >
        <i slot='icon' className='flex items-center justify-center'>
          <MaximCartIcon />
        </i>
      </SallaCartSummary>
    </>
  );
}

/** Prevents the header from auto-hiding while a Salla modal or drawer is open. */
function isInteractionActive(navOpen: boolean): boolean {
  if (navOpen) return true;
  if (typeof document === 'undefined') return false;
  const bodyClasses = document.body.className;
  if (
    bodyClasses.includes('modal-open') ||
    bodyClasses.includes('drawer-open') ||
    bodyClasses.includes('s-lock')
  ) {
    return true;
  }
  const activeElement = document.querySelector(
    'salla-modal[is-open], salla-modal.s-modal-open, salla-user-menu[is-open], salla-user-menu[opened], salla-user-menu.opened',
  );
  return !!activeElement;
}

export interface HeaderProps {
  navOpen?: boolean;
  onNavOpenChange?: (open: boolean) => void;
}

export function Header({
  navOpen: navOpenProp,
  onNavOpenChange,
}: HeaderProps = {}) {
  const { store, theme } = useTwilight();
  const { isLoggedIn } = useUser();
  const { t } = useTranslation();

  const settings = parseMaximHeaderSettings(
    theme?.settings as Record<string, unknown> | undefined,
  );

  const [navOpenState, setNavOpenState] = useState(false);
  const navOpen = navOpenProp ?? navOpenState;
  const setNavOpen = (open: boolean) => {
    if (navOpenProp === undefined) setNavOpenState(open);
    onNavOpenChange?.(open);
  };

  const [adBarClosed, setAdBarClosed] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hideOnScrollDown, setHideOnScrollDown] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const navbarHeightRef = useRef(80);
  const lastScrollTopRef = useRef(0);

  const isProductPage = useRouterState({
    select: (state) =>
      state.matches.some((match) => match.routeId === PRODUCT_ROUTE_ID),
  });
  const isHomePage = useRouterState({
    select: (state) =>
      state.matches.some((match) => match.routeId === HOME_ROUTE_ID),
  });

  const isOverlayActive = settings.isOverlay && isHomePage;
  const isAdBarVisible =
    settings.viewAdBar && !adBarClosed && settings.adBarAds.length > 0;

  // Measure natural header height into a ref (zero re-renders, no infinite loops)
  useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;

    const measure = () => {
      if (!isScrolled) {
        const h = inner.clientHeight;
        if (h > 0) navbarHeightRef.current = h;
      }
    };

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [isScrolled, settings.navbarStyle, settings.isTopNavEnabled]);

  // Sync body class for external styles
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isScrolled && settings.isSticky) {
      document.body.classList.add('navbar-sticky-active');
    } else {
      document.body.classList.remove('navbar-sticky-active');
    }
    return () => {
      document.body.classList.remove('navbar-sticky-active');
    };
  }, [isScrolled, settings.isSticky]);

  // Scroll listener for Sticky + Overlay + Auto-Hide
  useEffect(() => {
    if (!settings.isSticky) {
      setIsScrolled(false);
      setHideOnScrollDown(false);
      return;
    }

    let ticking = false;

    const handleScroll = () => {
      const scrollTop =
        window.pageYOffset || document.documentElement.scrollTop;
      const scrollThreshold = navbarHeightRef.current || 80;

      const nextScrolled = scrollTop >= scrollThreshold;
      setIsScrolled((prev) => (prev !== nextScrolled ? nextScrolled : prev));

      if (settings.isStickyHideView) {
        if (isInteractionActive(navOpen)) {
          setHideOnScrollDown((prev) => (prev !== false ? false : prev));
        } else if (scrollTop > scrollThreshold && nextScrolled) {
          if (scrollTop > lastScrollTopRef.current) {
            setHideOnScrollDown((prev) => (prev !== true ? true : prev));
          } else if (scrollTop < lastScrollTopRef.current) {
            setHideOnScrollDown((prev) => (prev !== false ? false : prev));
          }
        } else if (!nextScrolled) {
          setHideOnScrollDown((prev) => (prev !== false ? false : prev));
        }
      } else {
        setHideOnScrollDown((prev) => (prev !== false ? false : prev));
      }

      lastScrollTopRef.current = scrollTop <= 0 ? 0 : scrollTop;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    handleScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [settings.isSticky, settings.isStickyHideView, navOpen]);

  // Compute logos
  const normalLogoSrc = isHomePage
    ? settings.mainPageLogo || store?.logo
    : settings.otherPagesLogo || store?.logo;
  const showStickyLogo =
    settings.isLogoOptionsEnabled &&
    settings.isSticky &&
    settings.stickyLogo !== '';
  const showOverlayHoverLogo =
    settings.isLogoOptionsEnabled &&
    settings.isOverlay &&
    settings.isOverlayHoverEnabled &&
    settings.overlayHoverLogo !== '';

  const logoImgStyle: CSSProperties = {
    maxHeight:
      settings.isLogoOptionsEnabled &&
      settings.logoSizeMaxHeight &&
      settings.logoSizeMaxHeight !== 0
        ? `${settings.logoSizeMaxHeight}px`
        : '48px',
    maxWidth:
      settings.isLogoOptionsEnabled &&
      settings.logoSizeMaxWidth &&
      settings.logoSizeMaxWidth !== 0
        ? `${settings.logoSizeMaxWidth}px`
        : '160px',
    width: 'auto',
    height: 'auto',
    objectFit: 'contain',
  };

  // Compute CSS Custom Properties for Maxim colors, sticky blur, and overlay hover
  const finalMenuLinksColor =
    isOverlayActive && !isScrolled
      ? settings.menuLinksColorOverlay || settings.menuLinksColor
      : settings.menuLinksColor;

  const cleanStickyHex = settings.stickyNavbarBgColor.replace('#', '');
  const stickyBlurBg = settings.isNavStickyBlurry
    ? `#${cleanStickyHex}40`
    : settings.stickyNavbarBgColor;

  const cssVars = {
    '--menu-links-color-final': finalMenuLinksColor,
    '--menu-links-color-default': settings.menuLinksColor,
    '--menu-links-color-overlay': settings.menuLinksColorOverlay,
    '--navbar-bg-color': settings.navbarBgColor,
    '--sticky-navbar-bg': stickyBlurBg,
    '--sticky-navbar-blur': settings.isNavStickyBlurry ? 'blur(15px)' : 'none',
    '--overlay-hover-bg': `color-mix(in srgb, ${settings.overlayHoverBg} ${
      settings.overlayHoverBgOpacity * 100
    }%, transparent)`,
    '--overlay-hover-txt-color': settings.overlayHoverTxtColor,
    '--ad_bar_spacing_overlay': isAdBarVisible ? AD_BAR_HEIGHT : '0px',
    '--ad_bar_spacing_sticky':
      isAdBarVisible && settings.isAdBarSticky ? AD_BAR_HEIGHT : '0px',
  } as CSSProperties;

  // Compute dynamic header classes and inline styles
  const isStickyActive = settings.isSticky && isScrolled;
  const isOverlayTransparent = isOverlayActive && !isStickyActive;

  const headerClasses = [
    'store-header',
    'site-header',
    'site-header--default',
    isOverlayTransparent && 'navbar-overlay-transparent',
    isStickyActive && 'navbar-sticky',
    settings.isOverlayBlurry && 'is-overlay-blurry',
    settings.isOverlay &&
      settings.isOverlayHoverEnabled &&
      'is-overlay-hover-enabled',
    showStickyLogo && 'has-sticky-logo',
    showOverlayHoverLogo && 'has-overlay-hover-logo',
    isProductPage && 'site-header--product',
    isHomePage && 'site-header--home',
  ]
    .filter(Boolean)
    .join(' ');

  const autoHideStyles: CSSProperties =
    isStickyActive && settings.isStickyHideView
      ? {
          animation: 'none',
          transform: 'none',
          top: hideOnScrollDown
            ? `-${navbarHeightRef.current + 50}px`
            : 'var(--ad_bar_spacing_sticky, 0px)',
          transition: 'top 0.3s ease',
        }
      : {};

  const headerInlineStyle: CSSProperties = {
    ...cssVars,
    ...(isOverlayActive && !isStickyActive
      ? { height: 'auto', position: 'absolute' }
      : {}),
    ...autoHideStyles,
  };

  // Wrapper reserves height in document flow when non-overlay sticky header goes fixed
  const wrapperStyle: CSSProperties = {
    ...cssVars,
    height:
      settings.isSticky && !isOverlayActive && isStickyActive
        ? `${navbarHeightRef.current}px`
        : 'auto',
  };

  const searchLabel = t('blocks.header.search', 'Search');
  const menuLabel = t('blocks.header.main_menu', 'Open menu');
  const storeUrl = store?.url || '/';
  const storeName = store?.name || 'Store';

  const brandProps: BrandLogoProps = {
    storeUrl,
    storeName,
    isHomePage,
    normalLogoSrc,
    showStickyLogo,
    stickyLogoSrc: settings.stickyLogo,
    showOverlayHoverLogo,
    overlayHoverLogoSrc: settings.overlayHoverLogo,
    imgStyle: logoImgStyle,
  };

  return (
    <div className='maxim-header-root' style={wrapperStyle}>
      <HookSlot name='header:start' />

      <div className='site-header__ad'>
        <PageAdvertisements />
      </div>

      {isAdBarVisible && (
        <HeaderAdBar
          ads={settings.adBarAds}
          bgColor={settings.adBarBgColor}
          isSticky={settings.isAdBarSticky}
          showCloseButton={settings.showAdBarCloseButton}
          height={AD_BAR_HEIGHT}
          onClose={() => setAdBarClosed(true)}
        />
      )}

      <header
        ref={headerRef}
        className={headerClasses}
        style={headerInlineStyle}
        suppressHydrationWarning
      >
        <div
          id='classic-main-nav'
          className={`shadow-md ${isStickyActive ? 'nav-background-blur' : 'navbarbg'}`}
        >
          <div>
            <div ref={innerRef} className='inner bg-inherit py-3'>
              {settings.isTopNavEnabled && (
                <HeaderTopnav
                  hidden={isStickyActive}
                  isPagesEnabled={settings.isPagesEnabled}
                  isLangBtnEnabled={settings.isLangBtnEnabled}
                  isCurrBtnEnabled={settings.isCurrBtnEnabled}
                  isPhoneBtnEnabled={settings.isPhoneBtnEnabled}
                />
              )}

              <div className='container'>
                {/* Mobile Layout */}
                <div className='lg:hidden flex items-stretch justify-between relative'>
                  <div className='flex items-center gap-3'>
                    <HamburgerTrigger
                      onClick={() => setNavOpen(true)}
                      className='ltr:ml-2 rtl:mr-2'
                      label={menuLabel}
                    />
                    <button
                      type='button'
                      onClick={openSearch}
                      aria-label={searchLabel}
                      className='flex items-center justify-center'
                      style={{ color: 'var(--menu-links-color-final)' }}
                    >
                      <MaximSearchIcon />
                    </button>
                  </div>

                  <div className='flex items-center justify-center flex-1'>
                    <BrandLogo {...brandProps} />
                  </div>

                  <div className='flex items-center gap-3'>
                    <HeaderActions
                      showSearch={false}
                      searchLabel={searchLabel}
                      isLoggedIn={isLoggedIn}
                    />
                  </div>
                </div>

                {/* Desktop Layout */}
                <div className='hidden lg:block'>
                  {settings.navbarStyle === 'classic_menu_logo_side' && (
                    <div className='flex items-center justify-between relative'>
                      <div className='flex items-center flex-1 min-w-0'>
                        <BrandLogo
                          {...brandProps}
                          className='rtl:ml-4 ltr:mr-4 shrink-0'
                        />
                        <nav
                          className='site-header__mainmenu flex-1 min-w-0 w-full'
                          aria-label={menuLabel}
                        >
                          <HeaderMainMenu />
                        </nav>
                      </div>

                      <div className='flex items-center justify-end gap-3 shrink-0'>
                        <HeaderActions
                          showSearch
                          searchLabel={searchLabel}
                          isLoggedIn={isLoggedIn}
                        />
                      </div>
                    </div>
                  )}

                  {settings.navbarStyle === 'classic_center_menu' && (
                    <div className='flex items-center justify-between relative'>
                      <div className='flex items-center shrink-0'>
                        <BrandLogo
                          {...brandProps}
                          className='rtl:ml-4 ltr:mr-4'
                        />
                      </div>

                      <nav
                        className='site-header__mainmenu flex items-center justify-center flex-1 min-w-0 w-full'
                        aria-label={menuLabel}
                      >
                        <HeaderMainMenu />
                      </nav>

                      <div className='flex items-center justify-end gap-3 shrink-0'>
                        <HeaderActions
                          showSearch
                          searchLabel={searchLabel}
                          isLoggedIn={isLoggedIn}
                        />
                      </div>
                    </div>
                  )}

                  {settings.navbarStyle === 'classic_burger_menu' && (
                    <div className='grid grid-cols-3 items-center relative'>
                      <div className='flex items-center justify-start'>
                        <HamburgerTrigger
                          onClick={() => setNavOpen(true)}
                          label={menuLabel}
                        />
                      </div>

                      <div className='flex items-center justify-center'>
                        <BrandLogo
                          {...brandProps}
                          className='flex items-center justify-center'
                        />
                      </div>

                      <div className='flex items-center justify-end gap-3'>
                        <HeaderActions
                          showSearch
                          searchLabel={searchLabel}
                          isLoggedIn={isLoggedIn}
                        />
                      </div>
                    </div>
                  )}

                  {settings.navbarStyle === 'classic_center_menu_logo' && (
                    <>
                      <div
                        id='first-row'
                        className={`flex items-center relative ${
                          isStickyActive ? 'md:min-h-20' : ''
                        }`}
                      >
                        <div className='flex items-center flex-1 gap-3'>
                          <HamburgerTrigger
                            onClick={() => setNavOpen(true)}
                            stickyOnly
                            className='ltr:ml-2 rtl:mr-2'
                            label={menuLabel}
                          />
                          <button
                            type='button'
                            onClick={openSearch}
                            aria-label={searchLabel}
                            className='flex items-center justify-center'
                            style={{ color: 'var(--menu-links-color-final)' }}
                          >
                            <MaximSearchIcon />
                          </button>
                        </div>

                        <div className='flex items-center justify-center'>
                          <BrandLogo {...brandProps} />
                        </div>

                        <div className='flex items-center justify-end flex-1 gap-3'>
                          <HeaderActions
                            showSearch={false}
                            searchLabel={searchLabel}
                            isLoggedIn={isLoggedIn}
                          />
                        </div>
                      </div>

                      <div
                        id='show-long-menu'
                        className={`flex justify-center w-full mt-2${
                          isStickyActive ? ' hidden' : ''
                        }`}
                      >
                        <nav
                          className='site-header__mainmenu w-full block'
                          aria-label={menuLabel}
                        >
                          <HeaderMainMenu />
                        </nav>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <HeaderNav open={navOpen} onClose={() => setNavOpen(false)} />

      <SallaSearch suppressHydrationWarning />

      <HookSlot name='header:end' />
    </div>
  );
}
