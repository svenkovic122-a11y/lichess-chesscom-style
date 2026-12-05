// Original line icons (24x24, currentColor). Not taken from any other site.
(function () {
  'use strict';
  const s = (body, fill) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'}>${body}</svg>`;

  LCC.ICON = {
    logo: `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#81b64c"/><path fill="#fff" d="M11 25h11v-2.2c0-2.6-1.4-4.6-1.4-7.6 0-2.3 1-3.8 1-5.6 0-2.4-2-4.6-5.2-4.6-1 0-1.6.4-2.2 1l-1.4-1.1-.4 2.2-3.2 4.1c-.4.6-.3 1.3.3 1.6l.9.5c.5.3 1.1.2 1.5-.2l1.9-1.8c.6.8.9 1.8.6 2.9-.6 2.4-3.8 3.9-3.8 7.9V25z"/><rect x="9" y="25" width="15" height="2.4" rx="1.2" fill="#fff"/></svg>`,
    play: s('<path d="M12 3.2a3 3 0 0 1 2 5.3c1.4.7 2.3 2 2.4 3.5H7.6c.1-1.5 1-2.8 2.4-3.5a3 3 0 0 1 2-5.3zM8.6 13.5h6.8l1.2 4.8H7.4zM5.5 19.5h13a1 1 0 0 1 1 1v.5h-15v-.5a1 1 0 0 1 1-1z"/>', true),
    puzzles: s('<path d="M10 3.5a2 2 0 0 1 4 0V5h4a1 1 0 0 1 1 1v4h-1.5a2 2 0 0 0 0 4H19v4a1 1 0 0 1-1 1h-4v-1.5a2 2 0 0 0-4 0V19H6a1 1 0 0 1-1-1v-4h1.5a2 2 0 0 0 0-4H5V6a1 1 0 0 1 1-1h4z"/>', true),
    learn: s('<path d="M12 4 1.5 9 12 14l8.5-4v6h2V9z"/><path d="M6 12.6v3.6c0 1.6 2.7 3.3 6 3.3s6-1.7 6-3.3v-3.6l-6 2.9z"/>', true),
    watch: s('<rect x="2.5" y="5" width="19" height="13" rx="2.5"/><path d="m10 9 5 2.5-5 2.5z" fill="currentColor"/><path d="M8 21h8"/>'),
    news: s('<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2h-1"/><path d="M7.5 8.5h6M7.5 12h6M7.5 15.5h4"/>'),
    social: s('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.4-3.6 3.1-6 6.5-6s6.1 2.4 6.5 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14.2c2.7.2 4.6 2.3 5 5.3"/>'),
    more: s('<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>', true),
    search: s('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8"/>'),
    settings: s('<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9c.3.6.9 1 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    collapse: s('<path d="m15 6-6 6 6 6"/>'),
    expand: s('<path d="m9 6 6 6-6 6"/>'),
    help: s('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17h.01"/>'),
    bolt: s('<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>', true),
    bullet: s('<path d="M5 19 15.5 8.5M14 4l6 6-3 1.5-4.5-4.5z" /><path d="M4 20l2-5 3 3z" fill="currentColor"/>'),
    rapid: s('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M10 2.5h4"/>'),
    classical: s('<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/>'),
    friend: s('<path d="M7 11.5 12 7l5 4.5"/><path d="M9 12.5v6h6v-6"/><circle cx="12" cy="4" r="1.6"/>'),
    robot: s('<rect x="4.5" y="8" width="15" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16.5h5"/><circle cx="12" cy="3.5" r="1"/>'),
    trophy: s('<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20.5h7M10 17h4l.5 3.5h-5z"/>'),
    custom: s('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
    star: s('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', true),
    analysis: s('<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>'),
    book: s('<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H11v17H5.5A1.5 1.5 0 0 0 4 21.5zM20 4.5A1.5 1.5 0 0 0 18.5 3H13v17h5.5a1.5 1.5 0 0 1 1.5 1.5z"/>'),
    target: s('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
    fire: s('<path d="M12 22c4 0 7-2.8 7-6.8 0-4.6-4-6.7-4.6-11.2-2.4 1.6-3.9 4.1-3.6 7.1-1.2-.7-2-2-2.2-3.4C6.3 9.4 5 11.8 5 15.2 5 19.2 8 22 12 22z"/>'),
    flag: s('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
    chart: s('<path d="M3 20h18M6 16l4-5 3 3 5-7"/>'),
  };
})();
