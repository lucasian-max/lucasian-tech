import { memories, letter } from "./content.js";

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
memories.forEach((memory, index) => {
  const figure = document.createElement("figure");
  figure.className = "memory";
  figure.style.setProperty("--tilt", `${[-1.4, 0.8, -0.6, 1.5, 0][index % 5]}deg`);
  const button = document.createElement("button");
  button.className = "photo-button";
  button.type = "button";
  button.setAttribute(
    "aria-label",
    `Look closer: ${memory.alt}, ${memory.dateLabel}`,
  );
  const img = document.createElement("img");
  img.alt = memory.alt;
  img.loading = "lazy";
  img.decoding = "async";
  img.sizes = "auto, (max-width: 760px) 31vw, 19vw";
  img.srcset = memory.srcset;
  img.src = memory.thumb;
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
});

document.querySelector("#salutation").textContent = letter.salutation;
document.querySelector("#letter-closing").textContent = letter.closing;
document.querySelector("#letter-signature").textContent = letter.signature;
const letterBody = document.querySelector("#letter-body");
letter.paragraphs.forEach((text) => {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  letterBody.append(paragraph);
});

const dialog = document.querySelector(".lightbox");
const caption = dialog.querySelector("#lightbox-caption");
const count = dialog.querySelector("#lightbox-count");
let displayedPhoto;
let requestedPhoto;
let photoRequest = 0;
async function showPhoto(index) {
  requestedPhoto = (index + memories.length) % memories.length;
  const memory = memories[requestedPhoto];
  const request = ++photoRequest;
  const image = new Image();
  image.id = "lightbox-image";
  image.alt = memory.alt;
  image.src = memory.src;
  try {
    await image.decode();
  } catch {
    if (request !== photoRequest || !dialog.open) return;
    if (displayedPhoto === undefined) {
      caption.textContent = "Couldn’t load this photo.";
    } else {
      requestedPhoto = displayedPhoto;
    }
    return;
  }
  if (request !== photoRequest || !dialog.open) return;
  dialog.querySelector("#lightbox-image").replaceWith(image);
  displayedPhoto = requestedPhoto;
  caption.textContent = memory.dateLabel;
  count.textContent =
    `${String(displayedPhoto + 1).padStart(2, "0")} / ${String(memories.length).padStart(2, "0")}`;
}
function openPhoto(index) {
  if (!memories.length) return;
  displayedPhoto = undefined;
  const image = dialog.querySelector("#lightbox-image");
  image.removeAttribute("src");
  image.alt = "";
  count.textContent = "";
  caption.textContent = "Loading photo…";
  dialog.showModal();
  document.body.style.overflow = "hidden";
  showPhoto(index);
}
document
  .querySelector(".lightbox-close")
  .addEventListener("click", () => dialog.close());
document
  .querySelector("#previous-photo")
  .addEventListener("click", () => showPhoto(requestedPhoto - 1));
document
  .querySelector("#next-photo")
  .addEventListener("click", () => showPhoto(requestedPhoto + 1));
dialog.addEventListener("close", () => {
  if (!dialog.open) document.body.style.overflow = "";
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") {
    event.preventDefault();
    showPhoto(requestedPhoto + 1);
  }
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    showPhoto(requestedPhoto - 1);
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
