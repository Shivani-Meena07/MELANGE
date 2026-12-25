import React from 'react';

export default function SpiceIcon({ name, size = 19, className = '' }) {
  let graphic;

  switch (name) {
    case 'brand':
      graphic = (
        <>
          <path d="M2 21 12 4l10 17h-6l-4-7-4 7H2Z" />
          <path d="m11 21 6-10 6 10h-4l-2-3-2 3h-4Z" />
        </>
      );
      break;
    case 'overview':
      graphic = (
        <>
          <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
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
    case 'machinery':
      graphic = (
        <>
          <path d="M3 17h13l2-5 3 1 1 4h-3" />
          <path d="m8 17 2-8 5 2 2 6M11 9l4-4 3 1 2 5" />
          <path d="M5 17a2 2 0 1 0 4 0m7 0a2 2 0 1 0 4 0M2 20h20" />
        </>
      );
      break;
    case 'resources':
      graphic = (
        <>
          <path d="m12 2 6 7-6 13L6 9l6-7Z" />
          <path d="M12 2v20M6 9h12M9 9l3 13 3-13" />
        </>
      );
      break;
    case 'personnel':
      graphic = (
        <>
          <circle cx="9" cy="8" r="3.5" />
          <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5.5a3.5 3.5 0 0 1 0 6.8m2 2.2a5.5 5.5 0 0 1 3.5 5.5" />
        </>
      );
      break;
    case 'reports':
    case 'chart':
      graphic = (
        <>
          <path d="M3 20h18M5 17v-5m5 5V5m5 12v-8m5 8V8" />
        </>
      );
      break;
    case 'operations':
      graphic = (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 2.5 2.5L16.5 8" />
        </>
      );
      break;
    case 'check':
      graphic = <path d="m5 12 4 4L19 6" />;
      break;
    case 'schedule':
      graphic = (
        <>
          <rect x="3" y="5" width="18" height="16" rx="1" />
          <path d="M7 3v4m10-4v4M3 10h18m-12 4h.01m4 0h.01m-4 3h.01m4 0h.01" />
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
    case 'water':
      graphic = (
        <>
          <path d="M12 2s7 8.2 7 13a7 7 0 0 1-14 0c0-4.8 7-13 7-13Z" />
          <path d="M9 16a3 3 0 0 0 3 3" />
        </>
      );
      break;
    case 'search':
      graphic = (
        <>
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 5 5" />
        </>
      );
      break;
    case 'filter':
      graphic = <path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" />;
      break;
    case 'plus':
      graphic = <path d="M12 5v14m-7-7h14" />;
      break;
    case 'close':
      graphic = <path d="m6 6 12 12M18 6 6 18" />;
      break;
    case 'back':
      graphic = <path d="m11 5-7 7 7 7M4 12h16" />;
      break;
    case 'arrow':
      graphic = <path d="M4 12h15m-6-6 6 6-6 6" />;
      break;
    case 'eye':
      graphic = (
        <>
          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
          <circle cx="12" cy="12" r="2.5" />
        </>
      );
      break;
    case 'edit':
      graphic = (
        <>
          <path d="m4 16.5-.8 4.3 4.3-.8L20 7.5 16.5 4 4 16.5Z" />
          <path d="m14.5 6 3.5 3.5" />
        </>
      );
      break;
    case 'assign':
      graphic = (
        <>
          <circle cx="9" cy="8" r="3" />
          <path d="M3 20a6 6 0 0 1 12 0m2-9 2 2 4-4" />
        </>
      );
      break;
    case 'export':
      graphic = (
        <>
          <path d="M12 3v12m-5-5 5 5 5-5M4 20h16" />
        </>
      );
      break;
    case 'clock':
      graphic = (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </>
      );
      break;
    case 'optimize':
      graphic = (
        <>
          <path d="M3 17 9 11l4 4 8-9" />
          <path d="M15 6h6v6M3 21h18" />
        </>
      );
      break;
    case 'pin':
      graphic = (
        <>
          <path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Z" />
          <circle cx="12" cy="10" r="2" />
        </>
      );
      break;
    case 'pulse':
      graphic = (
        <>
          <path d="M2 12h4l3-7 5 14 3-7h5" />
        </>
      );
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
