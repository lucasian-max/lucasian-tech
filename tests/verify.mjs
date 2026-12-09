import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const SHOT_DIR = process.env.SHOT_DIR || join(ROOT, "tests", "shots");
const CHROME = process.env.CHROME_BIN || "/usr/bin/chromium";
const CDP_PORT = 9345;
const HTTP_PORT = 8112;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

let holdPhoto;
const server = createServer(async (req, res) => {
  const cleanPath = (req.url || "/").split("?")[0];
  if (cleanPath === "/appa/assets/photos/hearted-07.webp" && holdPhoto) {
    await holdPhoto();
  }
  let filePath = join(ROOT, cleanPath === "/" ? "index.html" : cleanPath);
  try {
    const st = statSync(filePath);
    if (st.isDirectory()) filePath = join(filePath, "index.html");
    const body = readFileSync(filePath);
    res.writeHead(200, {
      "Content-Type": MIME[extname(filePath)] || "application/octet-stream",
      "Content-Length": body.length,
    });
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
  }
});

await new Promise((r) => server.listen(HTTP_PORT, "127.0.0.1", r));

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = "") => {
  if (cond) {
    pass++;
    console.log(`  ok   ${name}`);
  } else {
    fail++;
    console.log(`  FAIL ${name}${detail ? " - " + detail : ""}`);
  }
};

const chrome = spawn(
  CHROME,
  [
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${mkdtempSync("/tmp/v3-chr-")}`,
    "--headless=new",
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--autoplay-policy=no-user-gesture-required",
    "--window-size=1440,900",
    "about:blank",
  ],
  { env: { ...process.env, TMPDIR: "/tmp" } }
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getWsUrl() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`);
      return (await r.json()).webSocketDebuggerUrl;
    } catch {
      await sleep(150);
    }
  }
  throw new Error("Chromium CDP did not start");
}

const ws = new WebSocket(await getWsUrl());
await new Promise((r) => (ws.onopen = r));

let seq = 0;
const pending = new Map();
const consoleErrors = [];
const pageErrors = [];

ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m);
    pending.delete(m.id);
    return;
  }
  if (m.method === "Runtime.exceptionThrown") {
    pageErrors.push(m.params?.exceptionDetails?.text || "exception");
  }
  if (m.method === "Runtime.consoleAPICalled" && m.params?.type === "error") {
    const txt = (m.params.args || []).map((a) => a.value ?? a.description ?? "").join(" ");
    consoleErrors.push(txt);
  }
};

const send = (method, params = {}, sessionId) =>
  new Promise((res) => {
    const id = ++seq;
    pending.set(id, res);
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });

const { result: tgt } = await send("Target.createTarget", { url: "about:blank" });
const { result: att } = await send("Target.attachToTarget", { targetId: tgt.targetId, flatten: true });
const S = att.sessionId;

await send("Runtime.enable", {}, S);
await send("Page.enable", {}, S);
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false }, S);
await send("Page.navigate", { url: `http://127.0.0.1:${HTTP_PORT}/` }, S);
await sleep(1200);

const evalJs = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }, S);
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
  return r.result?.result?.value;
};

async function shot(filename) {
  if (process.env.SKIP_SHOTS === "1") return;
  const r = await Promise.race([
    send("Page.captureScreenshot", { format: "png" }, S),
    sleep(5000).then(() => ({ timeout: true })),
  ]);
  if (r.timeout) {
    console.log(`  ..   screenshot skipped: ${filename}`);
    return;
  }
  writeFileSync(join(SHOT_DIR, filename), Buffer.from(r.result.data, "base64"));
}

console.log("\nverify: http://127.0.0.1:" + HTTP_PORT + "/\n");

const rootState = await evalJs(`(() => {
  const el = document.getElementById('ipod');
  const r = el && el.shadowRoot;
  if (!r) return { error: 'no shadowRoot' };
  const items = [...r.querySelectorAll('.menu-item .item-title')].map(n => n.textContent.trim());
  const title = r.querySelector('.screen-title')?.textContent?.trim();
  const hasNotes = !!document.getElementById('notes-toggle') || !!document.getElementById('notes-sheet');
  const hasBrand = !!document.getElementById('brand-home');
  const pillTitle = document.getElementById('music-title')?.textContent?.trim();
  const backlit = el.getAttribute('backlit');
  const html = document.documentElement.outerHTML;
  const leak = /self-hosted|audiobooks\.lucasian|karakeep\.lucasian|studio-ambient/i.test(html);
  return { title, items, hasNotes, hasBrand, pillTitle, backlit, leak };
})()`);

ok("title says Mridul Vijay", rootState.title === "Mridul Vijay", JSON.stringify(rootState));
ok("menu is Music, Projects, About, Contacts", JSON.stringify(rootState.items) === JSON.stringify(["Music", "Projects", "About", "Contacts"]), JSON.stringify(rootState.items));
ok("no Notes row or brand badge", !rootState.hasNotes && !rootState.hasBrand, JSON.stringify(rootState));
ok("remote starts on Sound Off", rootState.pillTitle === "Sound Off", rootState.pillTitle);
ok("backlit is on and no old service names leak", rootState.backlit === "true" && !rootState.leak, JSON.stringify(rootState));

await shot("v3-desktop-home.png");

await evalJs(`(() => {
  const r = document.getElementById('ipod').shadowRoot;
  r.querySelector('.menu-item.selected').click();
})()`);
await sleep(420);

const musicScreen = await evalJs(`(() => {
  const r = document.getElementById('ipod').shadowRoot;
  const lists = r.querySelectorAll('.menu-items');
  const active = lists[lists.length - 1];
  return {
    title: r.querySelector('.screen-title')?.textContent?.trim(),
    items: [...active.querySelectorAll('.menu-item .item-title')].map(n => n.textContent.trim()),
    hash: location.hash
  };
})()`);
ok("Music opens the song list", musicScreen.title === "Music" && musicScreen.items[0] === "Gypsy" && musicScreen.items.length === 8, JSON.stringify(musicScreen));

await shot("v3-desktop-songs.png");

await evalJs(`document.getElementById('music-toggle').click()`);
await sleep(900);
const playingState = await evalJs(`(() => {
  const pill = document.getElementById('music-pill');
  const title = document.getElementById('music-title')?.textContent?.trim();
  const artist = document.getElementById('music-artist')?.textContent?.trim();
  const pb = window.__IPOD_BRIDGE?.getPlayback();
  return {
    pillPlaying: pill?.getAttribute('data-playing'),
    title,
    artist,
    duration: Math.round(pb?.currentPlaybackDuration || 0),
    queueLen: pb?.queue?.length || 0
  };
})()`);
ok("remote plays all of Gypsy, over 3 minutes", playingState.pillPlaying === "true" && playingState.title === "Gypsy" && playingState.artist === "Fleetwood Mac" && playingState.duration > 180, JSON.stringify(playingState));

await evalJs(`document.getElementById('music-track').click()`);
await sleep(360);
await shot("v3-desktop-playing.png");

await evalJs(`window.__IPOD_BRIDGE.openScreen('main')`);
await sleep(300);
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }, S);
await sleep(300);
const mobileBounds = await evalJs(`(() => {
  const rig = document.getElementById('chassis-rig').getBoundingClientRect();
  return { left: Math.round(rig.left), right: Math.round(rig.right), vw: window.innerWidth };
})()`);
ok("phone layout fits without sideways scroll", mobileBounds.left >= 0 && mobileBounds.right <= mobileBounds.vw + 2, JSON.stringify(mobileBounds));
await shot("v3-mobile-home.png");

await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false }, S);
await send("Network.enable", {}, S);
await send("Network.setBlockedURLs", { urls: ["*/appa/app.js"] }, S);
await send("Page.navigate", { url: `http://127.0.0.1:${HTTP_PORT}/appa/` }, S);
await sleep(500);
const earlyPalette = await evalJs(`({
  accent: getComputedStyle(document.querySelector('h1')).color,
  background: getComputedStyle(document.querySelector('.hero')).backgroundImage,
  appExecuted: !!document.querySelector('#photo-wall img')
})`);
ok("Appa starts in Seiji with the app module blocked",
  earlyPalette.accent === "rgb(21, 62, 59)" && earlyPalette.background.includes("rgb(231, 233, 207)") && !earlyPalette.appExecuted,
  JSON.stringify(earlyPalette));
await send("Network.setBlockedURLs", { urls: [] }, S);
await send("Page.navigate", { url: `http://127.0.0.1:${HTTP_PORT}/appa/?test=wall#memories` }, S);
await sleep(1200);
const wall = await evalJs(`(async () => {
  const tiles = [...document.querySelectorAll('#photo-wall .memory')];
  const photos = new Map(tiles.map(tile => [tile.querySelector('img').src, tile.querySelector('img')]));
  for (const photo of photos.values()) photo.loading = 'eager';
  const loaded = await Promise.allSettled([...photos.values()].map(photo => photo.decode()));
  const lastTile = tiles.at(-1).getBoundingClientRect();
  const dates = tiles.map(tile => tile.querySelector('time'));
  const format = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  return {
    count: tiles.length,
    unique: photos.size,
    loaded: loaded.filter(photo => photo.status === 'fulfilled').length,
    dateOnly: tiles.every((tile, i) => dates[i]?.offsetHeight &&
      tile.textContent.trim() === format.format(new Date(dates[i].dateTime))),
    removed: ![...photos.keys()].some(src => src.includes('hearted-08')),
    newDate: dates.at(-1)?.textContent,
    newPhoto: tiles.at(-1).querySelector('img').src.endsWith('hearted-16-thumb.webp'),
    unclipped: lastTile.bottom <= document.querySelector('.memories').getBoundingClientRect().bottom
  };
})()`);
ok("Appa wall loads 15 unique photos with date-only labels and the new 3 Dec photo",
  wall.count === 15 && wall.unique === 15 && wall.loaded === 15 && wall.dateOnly && wall.removed &&
  wall.newDate === "3 Dec 2026" && wall.newPhoto && wall.unclipped, JSON.stringify(wall));

const letter = await evalJs(`(() => {
  const card = document.querySelector('.letter-paper');
  return [...card.querySelectorAll('#salutation, #letter-body > *, #letter-closing, #letter-signature')]
    .map(node => node.textContent);
})()`);
ok("Appa renders the final letter verbatim without a draft label", JSON.stringify(letter) === JSON.stringify([
  "Dear Appa,",
  "Thank you for always pushing me, despite how much it hurts you. I might not always appreciate it in the moment, but right now I understand why you do it and am eternally grateful for it. Despite me not always living up to your expectations, you keep the bar really high, and this time I will reach it.",
  "I hope your upcoming trip to India allows you to recharge and focus on what matters to you.",
  "Your loving son (most of the time),",
  "Mridul Vijay",
]));

const waitForPhoto = `async (src) => {
  const dialog = document.querySelector('.lightbox');
  for (let i = 0; i < 250; i++) {
    const photo = dialog.querySelector('img');
    if (photo.getAttribute('src')?.endsWith(src) && photo.complete && photo.naturalWidth) return photo;
    await new Promise(resolve => setTimeout(resolve, 20));
  }
  throw new Error('Viewer did not display ' + src);
}`;

await send("Emulation.setTouchEmulationEnabled", { enabled: true }, S);
for (const [width, height, top, right, bottom, left] of [[440, 956, 62, 0, 34, 0], [956, 440, 0, 62, 21, 62]]) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 3, mobile: true }, S);
  await evalJs(`for (const [edge, value] of Object.entries({top:${top},right:${right},bottom:${bottom},left:${left}})) {
    document.documentElement.style.setProperty('--safe-' + edge, value + 'px');
  }
  window.scrollTo({top:0,behavior:'instant'});`);
  const layout = await evalJs(`(async () => {
    await document.fonts.ready;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const bounds = selector => document.querySelector(selector).getBoundingClientRect();
    const safeWidth = selector => bounds(selector).left >= ${left} && bounds(selector).right <= innerWidth - ${right};
    const controls = ['.replay', '.scroll-cue', '.site-footer a', '.memory button'];
    return {
      noOverflow: document.documentElement.scrollWidth === innerWidth,
      safe: ['.replay', '.scroll-cue', '.photo-wall', '.letter-paper'].every(safeWidth),
      heroFits: bounds('.scroll-cue').bottom <= innerHeight - ${bottom} && bounds('.replay').top >= ${top} &&
        safeWidth('.hero-line.birthday') && bounds('.hero-line.birthday').top >= ${top},
      targets: controls.every(selector => bounds(selector).height >= 44 && bounds(selector).width >= 44),
      copy: document.querySelector('#memories-title').textContent === 'THE MOMENTS.' &&
        !document.querySelector('.section-heading, .wall-footer, .letter-intro, .paper-top'),
      readable: parseFloat(getComputedStyle(document.querySelector('#letter-body')).fontSize) >= 20 &&
        bounds('#letter-signature').bottom <= bounds('.letter-paper').bottom &&
        document.querySelector('.letter-paper').scrollWidth === document.querySelector('.letter-paper').clientWidth
    };
  })()`);
  ok(`Appa ${width}×${height}: safe-area layout, touch targets, and legible trimmed letter`,
    Object.values(layout).every(Boolean), JSON.stringify(layout));

  const album = await evalJs(`(async () => {
  const wall = document.querySelector('#photo-wall');
  const buttons = [...wall.querySelectorAll('button')];
  const tile = buttons.at(-1);
  const date = tile.parentElement.querySelector('time').textContent;
  const dialog = document.querySelector('.lightbox');
  const count = dialog.querySelector('#lightbox-count');
  const thumb = tile.querySelector('img');
  thumb.loading = 'eager';
  await thumb.decode();
  const sharp = thumb.currentSrc.endsWith('hearted-16.webp');
  tile.focus();
  tile.click();
  const photo = await (${waitForPhoto})('hearted-16.webp');
  const original = photo.src === tile.querySelector('img').src.replace('-thumb.webp', '.webp') &&
    dialog.querySelector('#lightbox-caption').textContent === date && count.textContent.endsWith('/ 15');
  const controlsFit = [...dialog.querySelectorAll('button')].every(button => {
    const rect = button.getBoundingClientRect();
    return rect.width >= 44 && rect.height >= 44 && rect.top >= ${top} && rect.bottom <= innerHeight - ${bottom} &&
      rect.left >= ${left} && rect.right <= innerWidth - ${right};
  });
  dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  const next = (await (${waitForPhoto})('hearted-01.webp')).src !== tile.querySelector('img').src.replace('-thumb.webp', '.webp');
  dialog.querySelector('.lightbox-close').click();
  const closed = !dialog.open;
  const focus = document.activeElement === tile;
  buttons[3].click();
  const widePhoto = await (${waitForPhoto})('hearted-04.webp');
  const compact = widePhoto.getBoundingClientRect().top - dialog.querySelector('.lightbox-toolbar').getBoundingClientRect().bottom <= 24;
  const close = dialog.querySelector('.lightbox-close');
  const ring = getComputedStyle(close);
  const outlineWidth = parseFloat(ring.outlineWidth);
  const outlineBottom = close.getBoundingClientRect().bottom + parseFloat(ring.outlineOffset) + outlineWidth;
  const closeFocusClear = document.activeElement === close && close.matches(':focus-visible') &&
    ring.outlineStyle === 'solid' && outlineWidth >= 2 && outlineBottom <= widePhoto.getBoundingClientRect().top;
  dialog.querySelector('.lightbox-close').click();
  const bounds = tile.getBoundingClientRect();
  return {
    original, next, sharp, controlsFit, closed, focus, compact, closeFocusClear,
    fits: document.documentElement.scrollWidth === innerWidth && bounds.left >= 0 &&
      bounds.right <= innerWidth && bounds.bottom <= document.querySelector('.memories').getBoundingClientRect().bottom
  };
})()`);
  ok(`Appa ${width}×${height}: high-DPR photos and dated viewer with reachable controls`,
    Object.values(album).every(Boolean), JSON.stringify(album));
}

await send("Emulation.setTouchEmulationEnabled", { enabled: false }, S);
await send("Network.setCacheDisabled", { cacheDisabled: true }, S);
let releasePhoto;
const photoBlocked = new Promise(resolve => {
  holdPhoto = () => new Promise(release => {
    releasePhoto = release;
    resolve(true);
  });
});
const viewerState = `(() => {
  const img = document.querySelector('#lightbox-image');
  return {
    photo: img.currentSrc.split('/').pop(),
    decoded: img.complete && img.naturalWidth > 0,
    date: document.querySelector('#lightbox-caption').textContent,
    count: document.querySelector('#lightbox-count').textContent,
  };
})()`;
await evalJs(`(async () => {
  document.querySelectorAll('#photo-wall button')[5].click();
  await (${waitForPhoto})('hearted-06.webp');
  document.querySelector('#next-photo').click();
})()`);
const blocked = await Promise.race([photoBlocked, sleep(5000).then(() => false)]);
const during = await evalJs(viewerState);
holdPhoto = undefined;
releasePhoto?.();
const after = await evalJs(`(async () => {
  await (${waitForPhoto})('hearted-07.webp');
  return ${viewerState};
})()`);
ok("Appa keeps the old image, date and count until the requested photo is decoded",
  blocked && during.photo === "hearted-06.webp" && during.decoded && during.date === "9 Aug 2026" && during.count === "06 / 15" &&
  after.photo === "hearted-07.webp" && after.decoded && after.date === "11 Aug 2026" && after.count === "07 / 15",
  JSON.stringify({ blocked, during, after }));
await evalJs("document.querySelector('.lightbox-close').click()");

// A heavily zoomed desktop has a very small CSS viewport. The dialog may
// scroll, but a decoded photo must never collapse behind its controls.
for (const [width, height] of [[320, 160], [390, 168], [844, 300], [1440, 900]]) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false }, S);
  const viewer = await evalJs(`(async () => {
    for (const edge of ['top', 'right', 'bottom', 'left']) {
      document.documentElement.style.setProperty('--safe-' + edge, '0px');
    }
    const tile = document.querySelector('#photo-wall button');
    tile.focus();
    tile.click();
    const dialog = document.querySelector('.lightbox');
    const photo = await (${waitForPhoto})('hearted-01.webp');
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    photo.scrollIntoView({ block: 'center', behavior: 'instant' });
    const image = photo.getBoundingClientRect();
    const frame = dialog.getBoundingClientRect();
    const visiblePhoto = image.width > 0 && image.height > 0 &&
      image.bottom > frame.top && image.top < frame.bottom;
    const controlsReachable = [...dialog.querySelectorAll('button')].every(button => {
      button.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      const bounds = button.getBoundingClientRect();
      return bounds.top >= frame.top && bounds.bottom <= frame.bottom &&
        bounds.left >= frame.left && bounds.right <= frame.right;
    });
    dialog.querySelector('.lightbox-close').click();
    return { visiblePhoto, imageHeight: image.height, controlsReachable,
      closed: !dialog.open, focus: document.activeElement === tile };
  })()`);
  ok(`Appa ${width}×${height}: photo stays visible and viewer controls remain reachable`,
    viewer.visiblePhoto && viewer.controlsReachable && viewer.closed && viewer.focus, JSON.stringify(viewer));
}

const dateOnlyViewer = await evalJs(`(async () => {
  const tiles = [...document.querySelectorAll('#photo-wall .memory')];
  const dialog = document.querySelector('.lightbox');
  const close = dialog.querySelector('.lightbox-close');
  const next = dialog.querySelector('#next-photo');
  const nav = next.parentElement;
  const first = tiles[0].querySelector('button');
  first.focus();
  first.click();
  let dateOnly = true;
  let closeFocusClear = false;
  for (const [i, tile] of tiles.entries()) {
    if (i > 0) next.click();
    const thumbnail = tile.querySelector('img');
    const src = thumbnail.src.split('/').pop().replace('-thumb.webp', '.webp');
    const photo = await (${waitForPhoto})(src);
    dateOnly &&= dialog.querySelector('figcaption').textContent === tile.querySelector('time').textContent &&
      photo.alt === thumbnail.alt && photo.alt !== '';
    if (i === 2) {
      const ring = getComputedStyle(close);
      const width = parseFloat(ring.outlineWidth);
      const bottom = close.getBoundingClientRect().bottom + parseFloat(ring.outlineOffset) + width;
      closeFocusClear = close.matches(':focus-visible') && ring.outlineStyle === 'solid' &&
        width >= 2 && bottom <= photo.getBoundingClientRect().top;
    }
  }
  const controlsOnly = nav.textContent.trim().replace(/\\s+/g, ' ') === '← Previous Next →';
  const noTooltips = !document.querySelector('#photo-wall [title], .lightbox [title]');
  close.click();
  return { dateOnly, closeFocusClear, controlsOnly, noTooltips };
})()`);
ok("Appa viewer shows only dates and navigation controls, with desktop focus clear of the image",
  Object.values(dateOnlyViewer).every(Boolean), JSON.stringify(dateOnlyViewer));

ok("no console or page errors", consoleErrors.length === 0 && pageErrors.length === 0, JSON.stringify({ consoleErrors, pageErrors }));

console.log(`\n${pass} passed, ${fail} failed\n`);
ws.close();
chrome.kill();
server.close();
process.exit(fail ? 1 : 0);
