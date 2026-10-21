import type { SVGProps } from 'react';

export function MaximLanguageIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width='20'
      height='20'
      viewBox='0 0 22 22'
      fill='none'
      aria-hidden='true'
      {...props}
    >
      <path
        d='M10.9987 20.1666C8.56755 20.1666 6.23599 19.2008 4.51691 17.4817C2.79782 15.7627 1.83203 13.4311 1.83203 10.9999C1.83203 8.56877 2.79782 6.2372 4.51691 4.51811C6.23599 2.79903 8.56755 1.83325 10.9987 1.83325C13.4298 1.83325 15.7614 2.79903 17.4805 4.51811C19.1996 6.2372 20.1654 8.56877 20.1654 10.9999'
        stroke='currentColor'
        strokeMiterlimit='10'
      />
      <path
        d='M1.83203 10.9999H14.207C14.207 5.93075 12.7679 1.83325 10.9987 1.83325C9.22953 1.83325 7.79036 5.93075 7.79036 10.9999C7.79036 16.0691 9.22953 20.1666 10.9987 20.1666'
        stroke='currentColor'
        strokeLinejoin='round'
      />
      <path
        d='M16.5 12.8333C15.7707 12.8333 15.0712 13.123 14.5554 13.6387C14.0397 14.1544 13.75 14.8539 13.75 15.5833C13.75 18.3883 16.5 20.1666 16.5 20.1666C16.5 20.1666 19.25 18.3883 19.25 15.5833C19.25 14.8539 18.9603 14.1544 18.4446 13.6387C17.9288 13.123 17.2293 12.8333 16.5 12.8333V12.8333Z'
        stroke='currentColor'
        strokeMiterlimit='10'
      />
      <path
        d='M16.4987 16.5001C17.005 16.5001 17.4154 16.0897 17.4154 15.5834C17.4154 15.0772 17.005 14.6667 16.4987 14.6667C15.9924 14.6667 15.582 15.0772 15.582 15.5834C15.582 16.0897 15.9924 16.5001 16.4987 16.5001Z'
        fill='currentColor'
        style={{ stroke: 'none' }}
      />
    </svg>
  );
}

export function MaximCurrencyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width='20'
      height='20'
      viewBox='0 0 22 22'
      fill='none'
      aria-hidden='true'
      {...props}
    >
      <path
        d='M7.44615 19.2463L2.28542 14.0946C1.99989 13.8033 1.83984 13.4117 1.83984 13.0038C1.83984 12.5959 1.99989 12.2043 2.28542 11.913L11.0029 3.19547C11.2942 2.90994 11.6858 2.75 12.0937 2.75C12.5016 2.75 12.8932 2.90994 13.1845 3.19547L19.7204 9.74048C19.8637 9.88277 19.9774 10.052 20.055 10.2384C20.1326 10.4249 20.1725 10.6248 20.1725 10.8267C20.1725 11.0287 20.1326 11.2286 20.055 11.415C19.9774 11.6015 19.8637 11.7707 19.7204 11.913L12.3871 19.2463'
        stroke='currentColor'
        strokeMiterlimit='10'
      />
      <path
        d='M4.46484 16.2762L15.3548 5.38623'
        stroke='currentColor'
        strokeMiterlimit='10'
      />
      <path
        d='M0.914062 19.2556H21.0807'
        stroke='currentColor'
        strokeMiterlimit='10'
      />
    </svg>
  );
}

/**
 * Search Icon: Uses `fill="currentColor"` and explicitly disables `stroke`
 * so `.store-header svg path { stroke: ... }` never makes it thick!
 */
export function MaximSearchIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width='22'
      height='22'
      viewBox='0 0 24 24'
      fill='none'
      aria-hidden='true'
      {...props}
    >
      <path
        fillRule='evenodd'
        clipRule='evenodd'
        d='M10.9985 3.5C6.97315 3.5 3.70996 6.76319 3.70996 10.7885C3.70996 14.8139 6.97315 18.0771 10.9985 18.0771C15.0238 18.0771 18.287 14.8139 18.287 10.7885C18.287 6.76319 15.0238 3.5 10.9985 3.5ZM2.20996 10.7885C2.20996 5.93476 6.14472 2 10.9985 2C15.8523 2 19.787 5.93476 19.787 10.7885C19.787 15.6423 15.8523 19.5771 10.9985 19.5771C6.14472 19.5771 2.20996 15.6423 2.20996 10.7885Z'
        fill='currentColor'
        style={{ stroke: 'none' }}
      />
      <path
        fillRule='evenodd'
        clipRule='evenodd'
        d='M16.4858 15.6475L22.1013 21.2484L21.042 22.3104L15.4265 16.7095L16.4858 15.6475Z'
        fill='currentColor'
        style={{ stroke: 'none' }}
      />
    </svg>
  );
}

/**
 * User Icon: Exact 16x16 viewBox from your `#icon-user` symbol
 */
export function MaximUserIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width='22'
      height='22'
      viewBox='0 0 16 16'
      fill='none'
      aria-hidden='true'
      {...props}
    >
      <path
        d='M10.25 4.25C10.25 3.58696 9.98657 2.95107 9.51773 2.48223C9.04889 2.01339 8.41304 1.75 7.75 1.75C7.08696 1.75 6.45111 2.01339 5.98227 2.48223C5.51343 2.95107 5.25 3.58696 5.25 4.25V5.5C5.25 6.16304 5.51343 6.79893 5.98227 7.26777C6.45111 7.73661 7.08696 8 7.75 8C8.41304 8 9.04889 7.73661 9.51773 7.26777C9.98657 6.79893 10.25 6.16304 10.25 5.5V4.25Z'
        stroke='currentColor'
        strokeWidth='1'
        strokeMiterlimit='10'
      />
      <path
        d='M2.125 14.25C3.075 11.675 5.25 9.875 7.75 9.875C10.25 9.875 12.425 11.675 13.375 14.25'
        stroke='currentColor'
        strokeWidth='1'
        strokeMiterlimit='10'
      />
    </svg>
  );
}

/**
 * Cart Icon: Exact 16x16 viewBox from your `#icon-cart` symbol
 */
export function MaximCartIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width='22'
      height='22'
      viewBox='0 0 16 16'
      fill='none'
      aria-hidden='true'
      {...props}
    >
      <path
        d='M3.82179 4.875H11.6843C12.0012 4.87423 12.3066 4.99385 12.5387 5.20967C12.7707 5.42548 12.9122 5.72141 12.9343 6.03753L13.3781 12.9125C13.3901 13.0839 13.3667 13.2559 13.3092 13.4178C13.2518 13.5797 13.1617 13.728 13.0444 13.8535C12.9271 13.979 12.7851 14.079 12.6275 14.1472C12.4698 14.2155 12.2998 14.2504 12.1281 14.25H3.37807C3.20628 14.2504 3.0363 14.2155 2.87865 14.1472C2.72099 14.079 2.57907 13.979 2.46178 13.8535C2.34448 13.728 2.25429 13.5797 2.19688 13.4178C2.13947 13.2559 2.11604 13.0839 2.12807 12.9125L2.57805 6.03753C2.60015 5.72248 2.74069 5.42746 2.97142 5.2118C3.20215 4.99615 3.50597 4.87581 3.82179 4.875Z'
        stroke='currentColor'
        strokeWidth='1'
        strokeMiterlimit='10'
      />
      <path
        d='M10.2539 4.25C10.2539 3.58696 9.99048 2.95107 9.52164 2.48223C9.0528 2.01339 8.41695 1.75 7.75391 1.75C7.09087 1.75 6.45502 2.01339 5.98618 2.48223C5.51733 2.95107 5.25391 3.58696 5.25391 4.25'
        stroke='currentColor'
        strokeWidth='1'
        strokeMiterlimit='10'
      />
      <path
        d='M5.25391 6.75C5.25391 7.41304 5.51733 8.04893 5.98618 8.51777C6.45502 8.98661 7.09087 9.25 7.75391 9.25C8.41695 9.25 9.0528 8.98661 9.52164 8.51777C9.99048 8.04893 10.2539 7.41304 10.2539 6.75'
        stroke='currentColor'
        strokeWidth='1'
        strokeMiterlimit='10'
      />
    </svg>
  );
}

export function MaximCloseAdIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width='7'
      height='7'
      viewBox='0 0 14 14'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      aria-hidden='true'
      {...props}
    >
      <path
        d='M1 1L13 13M1 13L13 1'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
      />
    </svg>
  );
}
