import { useEffect } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';

/* ─── Setting reader — same normalization as ProductCard.getSetting ──────── */
function getSetting(
  settings: Record<string, any> | undefined,
  key: string,
  fallback: any,
) {
  const val = settings?.[key];
  if (val === undefined || val === null) return fallback;

  // dropdown-list / items settings may come as { label, value, key }
  if (typeof val === 'object' && !Array.isArray(val) && 'value' in val) {
    return val.value;
  }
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

/* ─── 1. CSS variables on :root ─────────────────────────────────────────── */

function applyBorderRadius(settings: Record<string, any>) {
  const borderRadius = getSetting(
    settings,
    'theme_border_button_card_border_radius',
    3,
  );
  const mainPageBorderRadius = getSetting(
    settings,
    'theme_border_main_page_banners_border_radius',
    8,
  );
  const root = document.documentElement;
  root.style.setProperty('--main-theme-border-radius', `${borderRadius}px`);
  root.style.setProperty(
    '--main-theme-main-page-border-radius',
    `${mainPageBorderRadius}px`,
  );
}

function applySectionSpacing(settings: Record<string, any>) {
  const pcSpacing = getSetting(settings, 'theme_home_component_pc_spacing', 72);
  const mobileSpacing = getSetting(
    settings,
    'theme_home_component_mobile_spacing',
    32,
  );
  const root = document.documentElement;
  root.style.setProperty('--main-theme-pc-section-spacing', `${pcSpacing}px`);
  root.style.setProperty(
    '--main-theme-mobile-section-spacing',
    `${mobileSpacing}px`,
  );
}

function applyCardRowNumber(settings: Record<string, any>) {
  const raw = getSetting(settings, 'product_card_options_card_row_number', 4);
  const value = raw && raw !== 'undefined' ? String(raw) : '4';
  document.documentElement.style.setProperty(
    '--main-theme-card-row-number',
    value,
  );
}

function applyProductCardVariables(settings: Record<string, any>) {
  const root = document.documentElement;

  root.style.setProperty(
    '--product-card-sale-count-down-bg-color',
    String(
      getSetting(
        settings,
        'product_card_options_enable_sale_count_down_bg_color',
        '',
      ) ?? '',
    ),
  );
  root.style.setProperty(
    '--product-card-sale-count-down-text-color',
    String(
      getSetting(
        settings,
        'product_card_options_enable_sale_count_down_text_color',
        '',
      ) ?? '',
    ),
  );
  root.style.setProperty(
    '--product-card-sale-count-down-border-color',
    String(
      getSetting(
        settings,
        'product_card_options_enable_sale_count_down_border_color',
        '',
      ) ?? '',
    ),
  );
  root.style.setProperty(
    '--product-card-border-color',
    String(
      getSetting(
        settings,
        'product_card_options_border_color',
        'transparent',
      ) ?? 'transparent',
    ),
  );

  const padding =
    Number(getSetting(settings, 'product_card_options_padding_value', 0)) || 0;
  root.style.setProperty('--product-card-padding', `${padding}px`);

  const changeColor = !!getSetting(
    settings,
    'product_card_options_add_to_cart_change_color_enabled',
    false,
  );

  if (changeColor) {
    root.style.setProperty(
      '--product-card-btn-bg',
      String(
        getSetting(settings, 'product_card_options_add_to_cart_bg_color', '') ??
          '',
      ),
    );
    root.style.setProperty(
      '--product-card-btn-txt',
      String(
        getSetting(
          settings,
          'product_card_options_add_to_cart_txt_color',
          '',
        ) ?? '',
      ),
    );
  } else {
    root.style.setProperty('--product-card-btn-bg', 'var(--color-primary)');
    root.style.setProperty(
      '--product-card-btn-txt',
      'var(--color-primary-reverse)',
    );
  }
}

/* ─── 2. Injected <style> tags ──────────────────────────────────────────── */

function injectStyle(id: string, css: string) {
  let style = document.getElementById(id) as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement('style');
    style.id = id;
    document.head.appendChild(style);
  }
  style.textContent = css;
}

function removeStyle(id: string) {
  document.getElementById(id)?.remove();
}

function applySliderCardWidth(settings: Record<string, any>) {
  const isDesktop = !!getSetting(
    settings,
    'product_card_options_slider_card_small_width_enabled_desktop',
    false,
  );
  const isMobile = !!getSetting(
    settings,
    'product_card_options_slider_card_small_width_enabled_mobile',
    false,
  );

  if (!isDesktop && !isMobile) {
    removeStyle('slider-card-width-style');
    return;
  }

  let css = '';
  if (isDesktop) {
    css += `
      @media (min-width: 769px) {
        .s-products-slider-card {
          max-width: calc(100% / 6) !important;
          width: calc(100% / 6) !important;
        }
      }
    `;
  }
  if (isMobile) {
    css += `
      @media (max-width: 768px) {
        .s-products-slider-card {
          max-width: calc(100% / 2.5) !important;
          width: calc(100% / 2.5) !important;
        }
      }
    `;
  }
  injectStyle('slider-card-width-style', css);
}

function unifyProductCardImageHeight(settings: Record<string, any>) {
  const unify = !!getSetting(
    settings,
    'product_card_options_card_image_unify_height',
    false,
  );
  if (!unify) {
    removeStyle('unify-product-card-image-height-style');
    return;
  }
  injectStyle(
    'unify-product-card-image-height-style',
    `
      .s-product-card-entry .s-product-card-image,
      .s-product-card-entry .s-product-card-image-full {
        flex: 1 1 auto !important;
        max-height: none !important;
      }
      .s-product-card-entry .s-product-card-content {
        flex: none !important;
        margin-top: 0 !important;
      }
    `,
  );
}

/* ─── 3. Scroll-slide-bottom-up animation ───────────────────────────────── */

function initScrollSlideBottomUp(
  settings: Record<string, any>,
): (() => void) | undefined {
  if (getSetting(settings, 'disable_scroll_slide_bottom_up', false))
    return undefined;
  if (typeof IntersectionObserver === 'undefined') return undefined;

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .map((e) => e.target as HTMLElement);
      if (!visible.length) return;

      visible.forEach((el, idx) => {
        el.animate(
          [
            { opacity: 0, transform: 'translateY(30px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            duration: 1000,
            delay: idx * 80,
            easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
            fill: 'backwards',
          },
        );
        observer.unobserve(el);
      });
    },
    { threshold: 0.1 },
  );

  const register = () => {
    document
      .querySelectorAll<HTMLElement>('.scroll-slide-bottom-up:not(.observed)')
      .forEach((el) => {
        el.classList.add('observed');
        observer.observe(el);
      });
  };

  register();
  const mo = new MutationObserver(register);
  mo.observe(document.body, { childList: true, subtree: true });

  return () => {
    mo.disconnect();
    observer.disconnect();
  };
}

/* ─── 4. Legacy Twig web components — safe no-ops if none exist ─────────── */

function enableImagesOnProductLists(settings: Record<string, any>) {
  const enabled = !!getSetting(
    settings,
    'product_card_options_image_hover_change',
    false,
  );
  if (!enabled) return;

  document.querySelectorAll('salla-products-list').forEach((list: any) => {
    if (!list.hasAttribute('includes')) {
      list.setAttribute('includes', '["images"]');
      if (typeof list.reload === 'function') list.reload();
    }
  });
}

function bindProductCardVideos() {
  const sections = document.querySelectorAll('.custom-product-card-videos');
  if (!sections.length) return;

  const apply = (card: any, sectionId: string) => {
    if (!card || card.tagName !== 'CUSTOM-SALLA-PRODUCT-CARD') return;
    card.setAttribute('data-video-section', sectionId);
    card.setAttribute('product-card-show-video', 'true');
  };

  sections.forEach((section: any) => {
    const sectionId = section.dataset.videoSection;
    if (!sectionId) return;

    section
      .querySelectorAll('custom-salla-product-card')
      .forEach((card: any) => apply(card, sectionId));

    new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node: any) => {
          if (node.nodeType !== 1) return;
          if (node.tagName === 'CUSTOM-SALLA-PRODUCT-CARD') {
            apply(node, sectionId);
          } else if (node.querySelectorAll) {
            node
              .querySelectorAll('custom-salla-product-card')
              .forEach((c: any) => apply(c, sectionId));
          }
        });
      });
    }).observe(section, { childList: true, subtree: true });
  });
}

/* ─── 5. The hook ───────────────────────────────────────────────────────── */

/**
 * One-shot React replacement for the Twig `app.js` initializer.
 * Call it once inside `ThemeLayout` (which sits under `<TwilightProvider>`).
 */
export function useThemeInit() {
  const { theme } = useTwilight();
  const settings = theme?.settings as Record<string, any> | undefined;

  useEffect(() => {
    if (!settings) return;

    // CSS variables on :root
    applyBorderRadius(settings);
    applySectionSpacing(settings);
    applyCardRowNumber(settings);
    applyProductCardVariables(settings);

    // Injected stylesheets
    applySliderCardWidth(settings);
    unifyProductCardImageHeight(settings);

    // Legacy DOM helpers (no-ops if no Twig web components remain)
    enableImagesOnProductLists(settings);
    bindProductCardVideos();

    // Scroll animation (returns a cleanup)
    const cleanupScroll = initScrollSlideBottomUp(settings);

    return () => {
      cleanupScroll?.();
    };
  }, [settings]);
}
