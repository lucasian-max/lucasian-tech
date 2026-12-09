import { birthday, memories, letter, defaultPalette } from "./content.js";

const requestedPalette = new URLSearchParams(location.search).get("palette");
const palettes = ["paper", "seiji", "kohaku", "shiso"];
document.documentElement.dataset.palette = palettes.includes(requestedPalette)
  ? requestedPalette
  : defaultPalette;

document.querySelectorAll("[data-birthday]").forEach((node) => {
  node.textContent = birthday.label;
});

let letterIndex = 0;
document.querySelectorAll("[data-split]").forEach((line) => {
  const text = line.textContent;
  line.textContent = "";
  Array.from(text).forEach((character, index) => {
    const motion = document.createElement("span");
    motion.className = "letter-motion";
    const face = document.createElement("span");
    face.className = "letter-face";
    face.textContent = character;
    face.style.setProperty("--index", letterIndex++);
    face.style.setProperty("--tilt", `${index % 2 ? 13 : -13}deg`);
    motion.append(face);
    line.append(motion);
  });
});

const hero = document.querySelector(".hero");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const mobileLayout = matchMedia("(max-width: 760px)");
const shortViewport = matchMedia("(max-height: 600px)");
function replay() {
  hero.classList.remove("animate");
  // Restart the CSS entrance without adding another animation or event listener.
  void hero.offsetWidth;
  hero.classList.add("animate");
}
document.querySelector(".replay").addEventListener("click", replay);
replay();

const wall = document.querySelector("#photo-wall");
memories.forEach((memory, index) => {
  const figure = document.createElement("figure");
  figure.className = "memory";
  const button = document.createElement("button");
  button.className = "photo-button";
  button.type = "button";
  button.setAttribute(
    "aria-label",
    `Look closer: ${memory.caption}, ${memory.dateLabel}${memory.sample ? " (sample photo and date)" : ""}`,
  );
  const img = document.createElement("img");
  img.src = memory.src;
  img.alt = memory.alt;
  img.width = 1000;
  img.height = 700;
  img.loading = "lazy";
  img.decoding = "async";
  img.style.objectPosition = memory.position ?? "center";
  button.append(img);
  button.addEventListener("click", () => openPhoto(index));
  const caption = document.createElement("figcaption");
  const label = document.createElement("span");
  label.className = "memory-caption";
  label.textContent = memory.caption;
  const date = document.createElement("time");
  date.dateTime = memory.date;
  date.textContent = memory.dateLabel;
  caption.append(label, date);
  figure.append(button, caption);
  wall.append(figure);
});
document.querySelector(".sample-note").hidden = !memories.some(
  (memory) => memory.sample,
);

document.querySelector("#salutation").textContent = letter.salutation;
document.querySelector("#letter-closing").textContent = letter.closing;
document.querySelector("#letter-signature").textContent = letter.signature;
const letterBody = document.querySelector("#letter-body");
if (letter.draft) {
  const note = document.createElement("span");
  note.className = "draft-label";
  note.textContent = "A PLACEHOLDER, UNTIL I FIND MY WORDS";
  letterBody.append(note);
}
letter.paragraphs.forEach((text) => {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  letterBody.append(paragraph);
});

const dialog = document.querySelector(".lightbox");
let currentPhoto = 0;
function showPhoto(index) {
  currentPhoto = (index + memories.length) % memories.length;
  const memory = memories[currentPhoto];
  const img = document.querySelector("#lightbox-image");
  img.src = memory.src;
  img.alt = memory.alt;
  document.querySelector("#lightbox-caption").textContent =
    `${memory.caption} · ${memory.dateLabel}${memory.sample ? " · Sample photo & date" : ""}`;
  document.querySelector("#lightbox-count").textContent =
    `${String(currentPhoto + 1).padStart(2, "0")} / ${String(memories.length).padStart(2, "0")}`;
}
function openPhoto(index) {
  if (!memories.length) return;
  showPhoto(index);
  dialog.showModal();
  document.body.style.overflow = "hidden";
}
document
  .querySelector(".lightbox-close")
  .addEventListener("click", () => dialog.close());
document
  .querySelector("#previous-photo")
  .addEventListener("click", () => showPhoto(currentPhoto - 1));
document
  .querySelector("#next-photo")
  .addEventListener("click", () => showPhoto(currentPhoto + 1));
dialog.addEventListener("close", () => {
  document.body.style.overflow = "";
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") {
    event.preventDefault();
    showPhoto(currentPhoto + 1);
  }
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    showPhoto(currentPhoto - 1);
  }
});

// Native scrolling, one scheduled frame per scroll event, transforms only.
// The wall finishes assembling at 45% and stays still for the rest of the pin.
const cards = [...document.querySelectorAll(".memory")];
const letters = [...document.querySelectorAll(".letter-motion")];
const memorySection = document.querySelector(".memories");
const scene = document.querySelector(".wall-scene");
const clamp = (value) => Math.max(0, Math.min(1, value));
let frame = 0;
function renderScroll() {
  frame = 0;
  if (motionPreference.matches) {
    [...cards, ...letters].forEach((item) => {
      item.style.transform = "";
      item.style.opacity = "";
    });
    return;
  }
  const heroBounds = hero.getBoundingClientRect();
  const exit = clamp(-heroBounds.top / heroBounds.height);
  letters.forEach((item, index) => {
    const spread = ((index % 8) - 3.5) * 15;
    item.style.transform = `translate3d(${spread * exit}px,${-exit * (40 + (index % 4) * 22)}px,0) rotate(${exit * (index % 2 ? 8 : -8)}deg)`;
  });
  if (mobileLayout.matches || shortViewport.matches) {
    cards.forEach((item) => {
      item.style.transform = "";
    });
    return;
  }
  const bounds = memorySection.getBoundingClientRect();
  const distance = Math.max(1, memorySection.offsetHeight - scene.offsetHeight);
  const progress = clamp(-bounds.top / distance);
  const assembly = 1 - Math.pow(1 - clamp(progress / 0.45), 3);
  cards.forEach((item, index) => {
    const remaining = 1 - assembly;
    const x = ((index % 3) - 1) * 65;
    const y = 70 + (index % 3) * 30;
    item.style.transform = `translate3d(${x * remaining}px,${y * remaining}px,0) rotate(${(index % 2 ? 7 : -7) * remaining}deg) scale(${1 - 0.08 * remaining})`;
  });
}
function scheduleScroll() {
  if (!frame) frame = requestAnimationFrame(renderScroll);
}
addEventListener("scroll", scheduleScroll, { passive: true });
addEventListener("resize", scheduleScroll, { passive: true });
motionPreference.addEventListener("change", scheduleScroll);
mobileLayout.addEventListener("change", scheduleScroll);
shortViewport.addEventListener("change", scheduleScroll);
renderScroll();
