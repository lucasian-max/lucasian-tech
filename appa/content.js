// Everything personal lives here. Image paths are relative to this folder.
// Dates use ISO format; dateLabel is exactly what appears beside each photo.
export const memories = [
  {
    file: "hearted-01",
    widths: [360, 900],
    date: "2026-02-01",
    dateLabel: "1 Feb 2026",
    alt: "Appa walking through a shopping centre",
    position: "center 40%",
  },
  {
    file: "hearted-02",
    widths: [360, 900],
    date: "2026-05-15",
    dateLabel: "15 May 2026",
    alt: "Family piled together on the sofa",
    position: "center 55%",
  },
  {
    file: "hearted-03",
    widths: [480, 1200],
    date: "2026-06-13",
    dateLabel: "13 Jun 2026",
    alt: "Appa looking at a laptop at the table",
  },
  {
    file: "hearted-04",
    widths: [480, 1200],
    date: "2026-07-12",
    dateLabel: "12 Jul 2026",
    alt: "A quiet moment on the living-room sofa",
  },
  {
    file: "hearted-05",
    widths: [270, 675],
    date: "2026-08-09",
    dateLabel: "9 Aug 2026",
    alt: "Appa on the sofa with a child asleep in his lap",
    position: "center top",
  },
  {
    file: "hearted-06",
    widths: [270, 675],
    date: "2026-08-09",
    dateLabel: "9 Aug 2026",
    alt: "Appa looking down at the child next to him",
    position: "center top",
  },
  {
    file: "hearted-07",
    widths: [480, 1200],
    date: "2026-08-11",
    dateLabel: "11 Aug 2026",
    alt: "A figure lit by a small screen in a dark room",
  },
  {
    file: "hearted-09",
    widths: [480, 1200],
    date: "2026-09-06",
    dateLabel: "6 Sept 2026",
    alt: "Family gathered around a restaurant table",
  },
  {
    file: "hearted-10",
    widths: [480, 1200],
    date: "2026-09-28",
    dateLabel: "28 Sept 2026",
    alt: "A view from the back seat during a family drive",
  },
  {
    file: "hearted-11",
    widths: [480, 1200],
    date: "2026-09-30",
    dateLabel: "30 Sept 2026",
    alt: "People on the rocks beside the surf",
  },
  {
    file: "hearted-12",
    widths: [270, 675],
    date: "2026-09-30",
    dateLabel: "30 Sept 2026",
    alt: "Appa holding a white cup to his lips",
    position: "center 45%",
  },
  {
    file: "hearted-13",
    widths: [480, 1200],
    date: "2026-10-01",
    dateLabel: "1 Oct 2026",
    alt: "Appa in red beside the railing of a boat",
  },
  {
    file: "hearted-14",
    widths: [480, 1200],
    date: "2026-10-02",
    dateLabel: "2 Oct 2026",
    alt: "Appa standing on the beach with high-rises in the distance",
  },
  {
    file: "hearted-15",
    widths: [480, 1200],
    date: "2026-10-02",
    dateLabel: "2 Oct 2026",
    alt: "Appa walking toward the waves at sunrise",
  },
  {
    file: "hearted-16",
    widths: [360, 900],
    date: "2026-12-03",
    dateLabel: "3 Dec 2026",
    alt: "Appa resting on the floor with his hands behind his head",
    position: "center 28%",
  },
].map(({ file, widths: [thumbnailWidth, fullWidth], ...memory }) => {
  const src = `./assets/photos/${file}.webp`;
  const thumb = `./assets/photos/${file}-thumb.webp`;
  return { ...memory, src, thumb, srcset: `${thumb} ${thumbnailWidth}w, ${src} ${fullWidth}w` };
});

// Replace paragraphs with your letter. Each string becomes one paragraph.
export const letter = {
  salutation: "Dear Appa,",
  paragraphs: [
    "Thank you for always pushing me, despite how much it hurts you. I might not always appreciate it in the moment, but right now I understand why you do it and am eternally grateful for it. Despite me not always living up to your expectations, you keep the bar really high, and this time I will reach it.",
    "I hope your upcoming trip to India allows you to recharge and focus on what matters to you.",
  ],
  closing: "Your loving son (most of the time),",
  signature: "Mridul Vijay",
};
