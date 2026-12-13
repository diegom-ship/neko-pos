// Ikon garis (gaya Lucide, digambar ulang) untuk menggantikan simbol huruf seperti ▣ ♙ ♧
// yang tampil sebagai kotak atau berbeda-beda di tiap HP.
const NEKO_ICON_PATHS = {
  receipt: 'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6M9 16h4',
  wallet: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-4 2 4M16 13h2',
  card: 'M3 6h18v12H3zM3 10h18M7 15h3',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  calendar: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  layers: 'M12 3 2 8l10 5 10-5zM2 13l10 5 10-5M2 17l10 5 10-5',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 3.5a4 4 0 0 1 0 7.5M18 15c2.5.5 4 2.5 4 6',
  store: 'M3 9l2-5h14l2 5M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v8h14v-8M10 21v-5h4v5',
  filter: 'M3 5h18l-7 8v6l-4 2v-8z',
  tag: 'M3 12V3h9l9 9-9 9zM7.5 7.5h.01',
  percent: 'M19 5 5 19M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  options: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M16 4v4M10 10v4M18 16v4',
  share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
  image: 'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M15 9h.01',
  box: 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  download: 'M12 3v12M7 10l5 5 5-5M4 21h16',
  upload: 'M12 21V9M7 14l5-5 5 5M4 3h16',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',
  cart: 'M2 3h3l3 12h11l3-8H6.5M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  gift: 'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9S10 3 7 4.5 8.5 9 12 9zM12 9s2-6 5-4.5S15.5 9 12 9z',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2c3 3 3 17 0 20M12 2c-3 3-3 17 0 20',
  printer: 'M6 9V3h12v6M6 18H4v-8h16v8h-2M7 14h10v7H7z',
  note: 'M5 3h10l4 4v14H5zM14 3v5h5M8 13h8M8 17h5',
  building: 'M4 21V4h11v17M15 9h5v12M8 8h3M8 12h3M8 16h3M2 21h20',
  bell: 'M6 9a6 6 0 0 1 12 0c0 6 3 8 3 8H3s3-2 3-8M10 21a2 2 0 0 0 4 0',
  barcode: 'M4 5v14M7 5v14M10 5v14M14 5v14M17 5v14M20 5v14',
  leaf: 'M12 21c-5 0-8-4-8-9 4 0 8 3 8 9zM12 21c5 0 8-4 8-9-4 0-8 3-8 9zM12 12V3M9 6l3-3 3 3',
  bowl: 'M3 11h18a9 9 0 0 1-18 0zM7 7c0-2 2-2 2-4M12 7c0-2 2-2 2-4M17 7c0-2 2-2 2-4',
  cup: 'M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3',
  scissors: 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  home: 'M3 11 12 3l9 8M5 9.5V21h14V9.5M10 21v-6h4v6',
  book: 'M4 4h11a3 3 0 0 1 3 3v14H7a3 3 0 0 1-3-3zM18 17H7a3 3 0 0 0-3 3M8 8h6M8 12h5',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  alert: 'M12 3 2 21h20zM12 10v5M12 18h.01',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  back: 'M15 5l-7 7 7 7',
  sliders: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M16 4v4M10 10v4M18 16v4',
  type: 'M4 7V5h16v2M9 19h6M12 5v14',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 7v5l3 2',
  moon: 'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z',
  cash: 'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 9v.01M18 15v.01',
  bank: 'M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18',
  logout: 'M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10',
};

function nekoIcon(name) {
  const d = NEKO_ICON_PATHS[name];
  return d ? `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>` : '';
}

// Simbol huruf lama -> ikon. Dipasang otomatis pada teks yang dirender aplikasi,
// supaya tidak perlu mengubah ratusan template satu per satu.
const NEKO_GLYPHS = {
  '▣': 'receipt', '▦': 'grid', '▤': 'list', '▥': 'chart', '▢': 'calendar', '◈': 'layers', '◉': 'eye',
  '♙': 'user', '♧': 'users', '⌂': 'store', '☷': 'filter', '◇': 'tag', '▧': 'image', '▱': 'box',
  '⚙': 'settings', '⇩': 'download', '⇧': 'upload', '✎': 'edit', '♜': 'trash', '⌕': 'search',
  '🔒': 'lock', '🛒': 'cart', '🌐': 'globe', '✉': 'note',
};
const NEKO_GLYPH_RE = new RegExp(`(${Object.keys(NEKO_GLYPHS).join('|')})`, 'u');

function nekoReplaceGlyphs(root) {
  if (root.nodeType === 3) root = root.parentNode;
  if (!root || root.nodeType !== 1 || root.closest('textarea,script,style,svg')) return;
  [root, ...root.querySelectorAll('[placeholder]')].filter(el => el.placeholder).forEach(el => {
    if (NEKO_GLYPH_RE.test(el.placeholder)) el.placeholder = el.placeholder.replace(new RegExp(NEKO_GLYPH_RE.source, 'gu'), '').trim();
  });
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => NEKO_GLYPH_RE.test(n.nodeValue) && !n.parentNode.closest('textarea,script,style,svg,option')
      ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    const frag = document.createDocumentFragment();
    n.nodeValue.split(NEKO_GLYPH_RE).forEach(part => {
      if (NEKO_GLYPHS[part]) {
        const span = document.createElement('span');
        span.className = 'ico-wrap';
        span.innerHTML = nekoIcon(NEKO_GLYPHS[part]);
        frag.appendChild(span);
      } else if (part) {
        frag.appendChild(document.createTextNode(part));
      }
    });
    n.parentNode.replaceChild(frag, n);
  });
}

new MutationObserver(records => records.forEach(r => r.addedNodes.forEach(nekoReplaceGlyphs)))
  .observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener('DOMContentLoaded', () => nekoReplaceGlyphs(document.body));
