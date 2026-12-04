/* ============================================================
   آیکون‌های خطی (SVG) — بدون وابستگی خارجی
   ============================================================ */
(function () {
  'use strict';
  const P = {
    save: 'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z M17 21v-8H7v8 M7 3v5h8',
    undo: 'M3 7v6h6 M3.5 13a9 9 0 1 0 3-9',
    redoOf: 'M21 7v6h-6 M20.5 13a9 9 0 1 1-3-9',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6',
    files: 'M15 2H6a2 2 0 0 0-2 2v13 M9 6h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z',
    plus: 'M12 5v14 M5 12h14',
    minus: 'M5 12h14',
    template: 'M4 4h16v6H4z M4 14h7v6H4z M15 14h5v6h-5z',
    layers: 'M12 2 2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5',
    type: 'M4 7V5h16v2 M9 5v14 M15 5v14 M7 19h4 M13 19h4',
    palette: 'M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3 3h-2a2 2 0 0 0-1 3.7c.4.6.2 2.3-3 2.3z M7.5 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2z M12 6.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2z M16.5 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
    layout: 'M3 3h18v18H3z M9 3v18 M3 9h18',
    image: 'M3 3h18v18H3z M3 15l5-5 4 4 3-3 6 6',
    download: 'M12 3v12 M7 11l5 5 5-5 M5 21h14',
    upload: 'M12 21V9 M7 13l5-5 5 5 M5 3h14',
    print: 'M6 9V3h12v6 M6 18H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2 M6 14h12v7H6z',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3',
    check: 'M20 6 9 17l-5-5',
    x: 'M18 6 6 18 M6 6l12 12',
    chevronDown: 'M6 9l6 6 6-6',
    chevronLeft: 'M15 18l-6-6 6-6',
    chevronRight: 'M9 18l6-6-6-6',
    grip: 'M9 5h.01 M9 12h.01 M9 19h.01 M15 5h.01 M15 12h.01 M15 19h.01',
    trash: 'M3 6h18 M8 6V4h8v2 M19 6l-1 15H6L5 6 M10 11v6 M14 11v6',
    copy: 'M9 9h11v11H9z M5 15H4V4h11v1',
    eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    eyeOff: 'M17.9 17.9A10.4 10.4 0 0 1 12 19c-6.5 0-10-7-10-7a18 18 0 0 1 5.1-5.4 M9.9 4.2A10 10 0 0 1 12 4c6.5 0 10 7 10 7a18 18 0 0 1-2.2 3.2 M1 1l22 22',
    up: 'M12 19V5 M5 12l7-7 7 7',
    down: 'M12 5v14 M19 12l-7 7-7-7',
    settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H2a2 2 0 1 1 0-4h.2A1.7 1.7 0 0 0 3.8 8a1.7 1.7 0 0 0-.4-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H8a1.7 1.7 0 0 0 1-1.5V2a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V8a1.7 1.7 0 0 0 1.5 1H22a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.4 1z',
    wand: 'M4 20 20 4 M14 4l2 2 M18 8l2 2 M6 14l4 4 M2 8l2-2 M10 2l2 2',
    list: 'M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01',
    table: 'M3 3h18v18H3z M3 9h18 M3 15h18 M9 3v18',
    quote: 'M7 7v6H4V7z M17 7v6h-3V7z M4 13c0 3 1 4 3 4 M14 13c0 3 1 4 3 4',
    pen: 'M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    note: 'M4 4h16v11l-5 5H4z M15 21v-5h5 M8 8h8 M8 12h5',
    shield: 'M12 2 3 6v6c0 5 4 9 9 10 5-1 9-5 9-10V6z M9 12l2 2 4-4',
    scale: 'M12 3v18 M7 21h10 M5 7h14 M5 7l-3 6h6z M19 7l3 6h-6z',
    stamp: 'M9 3h6v6l2 3H7l2-3z M5 18h14v3H5z M7 15h10',
    calendar: 'M3 5h18v16H3z M3 11h18 M8 3v4 M16 3v4',
    hash: 'M4 9h16 M4 15h16 M10 3 8 21 M16 3l-2 18',
    alignRight: 'M21 6H3 M21 12H9 M21 18H6',
    alignJustify: 'M21 6H3 M21 12H3 M21 18H3',
    alignCenter: 'M21 6H3 M18 12H6 M19 18H5',
    focus: 'M8 3H5a2 2 0 0 0-2 2v3 M16 3h3a2 2 0 0 1 2 2v3 M8 21H5a2 2 0 0 1-2-2v-3 M16 21h3a2 2 0 0 0 2-2v-3',
    zoomIn: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3 M11 8v6 M8 11h6',
    zoomOut: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3 M8 11h6',
    logo: 'M12 2l9 5v10l-9 5-9-5V7z M12 7l5 3v6l-5 3-5-3V10z',
    stamp2: 'M12 2 4 6v5h16V6z M6 11v5h12v-5 M4 16h16v5H4z',
    duplicate: 'M8 8h12v12H8z M4 16V4h12',
    arrowUpRight: 'M7 17 17 7 M7 7h10v10',
    book: 'M4 4h7v16H4z M13 4h7v16h-7z',
    clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2',
    warning: 'M12 3 2 21h20z M12 9v6 M12 18h.01',
    info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 16v-5 M12 8h.01',
    lock: 'M5 11h14v11H5z M8 11V7a4 4 0 0 1 8 0v4',
    refresh: 'M21 12a9 9 0 1 1-3-6.7L21 8 M21 3v5h-5',
    grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    pdf: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M8 15h1.5a1.5 1.5 0 0 0 0-3H8v6 M13 18v-6h1.5a2 2 0 0 1 0 6z',
    word: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M7 13l1.5 5 1.5-3.5 1.5 3.5L13 13',
    sidebar: 'M3 3h18v18H3z M15 3v18',
    more: 'M12 6h.01 M12 12h.01 M12 18h.01'
  };

  function icon(name, cls) {
    const d = P[name];
    if (!d) return '';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="' + (cls || '') + '" aria-hidden="true">' +
      d.split(' M').map((seg, i) => '<path d="' + (i === 0 ? seg : 'M' + seg) + '"/>').join('') + '</svg>';
  }

  window.ICONS = { icon, paths: P };
})();
