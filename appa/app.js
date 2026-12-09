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
function replay() {
  hero.classList.remove("animate");
  // Restart the CSS entrance without adding another animation or event listener.
  void hero.offsetWidth;
  hero.classList.add("animate");
}
document.querySelector(".replay").addEventListener("click", replay);
replay();

const wall = document.querySelector("#photo-wall");
function addPhotoTile(memory, index, tileIndex) {
  const figure = document.createElement("figure");
  figure.className = "memory";
  figure.style.setProperty("--tilt", `${[-1.4, 0.8, -0.6, 1.5, 0][tileIndex % 5]}deg`);
  const button = document.createElement("button");
  button.className = "photo-button";
  button.type = "button";
  button.setAttribute(
    "aria-label",
    `Look closer: ${memory.caption}, ${memory.dateLabel}`,
  );
  const img = document.createElement("img");
  img.src = memory.thumb;
  img.alt = memory.alt;
  img.loading = "lazy";
  img.decoding = "async";
  img.style.objectPosition = memory.position ?? "center";
  button.append(img);
  button.addEventListener("click", () => openPhoto(index));
  const caption = document.createElement("figcaption");
  const date = document.createElement("time");
  date.dateTime = memory.date;
  date.textContent = memory.dateLabel;
  caption.append(date);
  figure.append(button, caption);
  wall.append(figure);
}
const wallPasses = 6;
for (let pass = 0; pass < wallPasses; pass++) {
  memories.forEach((_, slot) => {
    const index = (slot + pass * 7) % memories.length;
    addPhotoTile(memories[index], index, pass * memories.length + slot);
  });
}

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
    `${memory.caption} · ${memory.dateLabel}`;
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
const letters = [...document.querySelectorAll(".letter-motion")];
const clamp = (value) => Math.max(0, Math.min(1, value));
let frame = 0;
function renderScroll() {
  frame = 0;
  if (motionPreference.matches) {
    letters.forEach((item) => {
      item.style.transform = "";
    });
    return;
  }
  const heroBounds = hero.getBoundingClientRect();
  const exit = clamp(-heroBounds.top / heroBounds.height);
  letters.forEach((item, index) => {
    const spread = ((index % 8) - 3.5) * 15;
    item.style.transform = `translate3d(${spread * exit}px,${-exit * (40 + (index % 4) * 22)}px,0) rotate(${exit * (index % 2 ? 8 : -8)}deg)`;
  });
}
function scheduleScroll() {
  if (!frame) frame = requestAnimationFrame(renderScroll);
}
addEventListener("scroll", scheduleScroll, { passive: true });
addEventListener("resize", scheduleScroll, { passive: true });
motionPreference.addEventListener("change", scheduleScroll);
renderScroll();
