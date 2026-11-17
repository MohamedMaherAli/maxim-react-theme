import { useEffect, useRef, useState } from 'react';
import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';
import { MaximCloseAdIcon } from './MaximHeaderIcons';

export interface MaximAdItem {
  url?: string;
  icon?: string;
  show_icon?: boolean;
  title_color?: string;
  title?: { ar?: string; en?: string } | string;
}

interface HeaderAdBarProps {
  ads: MaximAdItem[];
  bgColor?: string;
  isSticky: boolean;
  showCloseButton: boolean;
  height?: string;
  onClose: () => void;
}

const REPEAT_COUNT = 10;
const MARQUEE_SPEED = 50;

function resolveAdTitle(title: MaximAdItem['title'], isRtl: boolean): string {
  if (!title) return '';
  if (typeof title === 'string') return title;
  if (isRtl) {
    return title.ar && title.ar.trim() !== '' ? title.ar : (title.en ?? '');
  }
  return title.en && title.en.trim() !== '' ? title.en : (title.ar ?? '');
}

export function HeaderAdBar({
  ads,
  bgColor,
  isSticky,
  showCloseButton,
  height = '37px',
  onClose,
}: HeaderAdBarProps) {
  const { locale } = useTwilight();
  const isRtl = locale?.isRtl ?? true;
  const containerRef = useRef<HTMLDivElement>(null);
  const track1Ref = useRef<HTMLDivElement>(null);
  const track2Ref = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const tracks = [track1Ref.current, track2Ref.current].filter(
      (el): el is HTMLDivElement => el !== null,
    );
    if (!tracks.length) return;

    const updateAnimation = () => {
      const dirRtl =
        typeof document !== 'undefined'
          ? document.documentElement.dir === 'rtl'
          : isRtl;
      tracks.forEach((content, index) => {
        const width = content.scrollWidth;
        if (width <= 0) return;
        const duration = width / MARQUEE_SPEED;
        content.style.animationName = dirRtl
          ? 'marqueeText-rtl'
          : 'marqueeText-ltr';
        content.style.animationDuration = `${duration}s`;
        content.style.animationDelay = `${-(duration / tracks.length) * index}s`;
      });
    };

    updateAnimation();
    window.addEventListener('resize', updateAnimation);
    return () => window.removeEventListener('resize', updateAnimation);
  }, [ads, isRtl]);

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  if (!ads || ads.length === 0) return null;

  const repeatedAds = Array.from({ length: REPEAT_COUNT }, (_, rIndex) =>
    ads.map((ad, aIndex) => ({ ad, key: `${rIndex}-${aIndex}` })),
  ).flat();

  const renderTrackItems = () =>
    repeatedAds.map(({ ad, key }) => {
      const text = resolveAdTitle(ad.title, isRtl);
      const inner = (
        <>
          {ad.icon && ad.show_icon && (
            <i className={ad.icon} style={{ color: ad.title_color }} />
          )}
          <span style={{ color: ad.title_color }}>{text}</span>
        </>
      );

      return (
        <span
          key={key}
          className='ad-bar-item'
          style={!ad.url ? { pointerEvents: 'none' } : undefined}
        >
          {ad.url ? (
            <a
              href={ad.url}
              target='_blank'
              rel='noopener noreferrer'
              style={{
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              {inner}
            </a>
          ) : (
            inner
          )}
        </span>
      );
    });

  return (
    <>
      {/* 
        CRITICAL: If the Ad Bar is position: fixed, we must insert an invisible placeholder
        so the header below it doesn't jump up behind the ad bar!
      */}
      {isSticky && !closing && <div style={{ height }} aria-hidden='true' />}

      <div
        id='ad-bar-container'
        ref={containerRef}
        className={`w-full overflow-hidden marqueeText`}
        style={{
          position: isSticky ? 'fixed' : 'relative',
          top: isSticky ? 0 : 'auto',
          left: 0,
          right: 0,
          height: closing ? '0px' : height,
          backgroundColor: bgColor,
          zIndex: 101, // Stays above the sticky header (which is z-index: 100)
          transition: 'height 0.3s ease',
        }}
      >
        {showCloseButton && (
          <button
            id='ad-bar-close'
            type='button'
            onClick={handleClose}
            className='hover:bg-gray-100'
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'white',
              display: 'flex',
              borderRadius: '50%',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'black',
              cursor: 'pointer',
              zIndex: 150,
              width: '18px',
              height: '18px',
              padding: 0,
              border: 'none',
            }}
            aria-label='Close ad bar'
          >
            <MaximCloseAdIcon />
          </button>
        )}

        <div ref={track1Ref} className='marquee-content'>
          {renderTrackItems()}
        </div>

        <div ref={track2Ref} className='marquee-content marquee-content-2'>
          {renderTrackItems()}
        </div>
      </div>
    </>
  );
}
