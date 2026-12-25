import React from 'react';

export default function ArrakisGlyph({
  name,
  className = '',
  size = 20,
}) {
  let graphic;

  switch (name) {
    case 'brand':
      graphic = (
        <>
          <path d="M2 21 13 3l11 18h-6l-5-8-5 8H2Z" />
          <path d="m11 21 7-11 7 11h-5l-2-3-2 3h-5Z" />
        </>
      );
      break;
    case 'sites':
      graphic = (
        <>
          <path d="m3 19 7-11 4 6 3-4 4 9H3Z" />
          <path d="M5 21h14" />
        </>
      );
      break;
    case 'spice':
      graphic = (
        <>
          <path d="m12 2 6 7-6 13L6 9l6-7Z" />
          <path d="M12 2v20M6 9h12M9 9l3 13 3-13" />
        </>
      );
      break;
    case 'harvester':
      graphic = (
        <>
          <path d="M3 17h13l2-5 3 1 1 4h-3" />
          <path d="m8 17 2-8 5 2 2 6M11 9l4-4 3 1 2 5" />
          <path d="M5 17a2 2 0 1 0 4 0m7 0a2 2 0 1 0 4 0" />
          <path d="M2 20h20" />
        </>
      );
      break;
    case 'warning':
      graphic = (
        <>
          <path d="M12 3 22 21H2L12 3Z" />
          <path d="M12 9v5m0 3h.01" />
        </>
      );
      break;
    case 'restricted':
      graphic = (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m6 6 12 12" />
        </>
      );
      break;
    case 'pin':
      graphic = (
        <>
          <path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Z" />
          <circle cx="12" cy="10" r="2.3" />
        </>
      );
      break;
    case 'back':
      graphic = (
        <>
          <path d="m11 5-7 7 7 7" />
          <path d="M4 12h16" />
        </>
      );
      break;
    case 'proceed':
      graphic = (
        <>
          <path d="M4 12h15m-6-6 6 6-6 6" />
        </>
      );
      break;
    case 'compass':
      graphic = (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="m15.5 8.5-2.2 5-4.8 2 2-4.8 5-2.2Z" />
        </>
      );
      break;
    case 'crosshair':
      graphic = (
        <>
          <circle cx="12" cy="12" r="7" />
          <path d="M12 2v4m0 12v4M2 12h4m12 0h4" />
          <circle cx="12" cy="12" r="1" />
        </>
      );
      break;
    case 'globe':
      graphic = (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
        </>
      );
      break;
    case 'filter':
      graphic = <path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" />;
      break;
    case 'plus':
      graphic = <path d="M12 5v14m-7-7h14" />;
      break;
    case 'minus':
      graphic = <path d="M5 12h14" />;
      break;
    default:
      graphic = null;
  }

  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      aria-hidden="true"
    >
      {graphic}
    </svg>
  );
}
