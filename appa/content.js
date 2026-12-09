// Everything personal lives here. Image paths are relative to this folder.
// Choose paper, seiji, kohaku, or shiso. Preview alternatives with ?palette=seiji.
export const defaultPalette = "seiji";
// Dates use ISO format; dateLabel is exactly what appears beside each photo.
export const birthday = {
  date: "2026-12-10",
  label: "10 DECEMBER",
};

export const memories = [
  {
    file: "hearted-01",
    date: "2026-02-01",
    dateLabel: "1 Feb 2026",
    caption: "At the shops",
    alt: "Appa walking through a shopping centre",
    position: "center 40%",
  },
  {
    file: "hearted-02",
    date: "2026-05-15",
    dateLabel: "15 May 2026",
    caption: "The sofa pile",
    alt: "Family piled together on the sofa",
    position: "center 55%",
  },
  {
    file: "hearted-03",
    date: "2026-06-13",
    dateLabel: "13 Jun 2026",
    caption: "A look at the laptop",
    alt: "Appa looking at a laptop at the table",
  },
  {
    file: "hearted-04",
    date: "2026-07-12",
    dateLabel: "12 Jul 2026",
    caption: "A quiet evening",
    alt: "A quiet moment on the living-room sofa",
  },
  {
    file: "hearted-05",
    date: "2026-08-09",
    dateLabel: "9 Aug 2026",
    caption: "A lap to nap on",
    alt: "Appa on the sofa with a child asleep in his lap",
    position: "center 60%",
  },
  {
    file: "hearted-06",
    date: "2026-08-09",
    dateLabel: "9 Aug 2026",
    caption: "Side by side",
    alt: "Appa looking down at the child next to him",
    position: "center 45%",
  },
  {
    file: "hearted-07",
    date: "2026-08-11",
    dateLabel: "11 Aug 2026",
    caption: "Lights out",
    alt: "A figure lit by a small screen in a dark room",
  },
  {
    file: "hearted-08",
    date: "2026-08-16",
    dateLabel: "16 Aug 2026",
    caption: "In the crowd",
    alt: "A group standing together at an evening event",
  },
  {
    file: "hearted-09",
    date: "2026-09-06",
    dateLabel: "6 Sept 2026",
    caption: "Around the table",
    alt: "Family gathered around a restaurant table",
  },
  {
    file: "hearted-10",
    date: "2026-09-28",
    dateLabel: "28 Sept 2026",
    caption: "On the road",
    alt: "A view from the back seat during a family drive",
  },
  {
    file: "hearted-11",
    date: "2026-09-30",
    dateLabel: "30 Sept 2026",
    caption: "Down by the sea",
    alt: "People on the rocks beside the surf",
  },
  {
    file: "hearted-12",
    date: "2026-09-30",
    dateLabel: "30 Sept 2026",
    caption: "A warm cup",
    alt: "Appa holding a white cup to his lips",
    position: "center 45%",
  },
  {
    file: "hearted-13",
    date: "2026-10-01",
    dateLabel: "1 Oct 2026",
    caption: "Out on the water",
    alt: "Appa in red beside the railing of a boat",
  },
  {
    file: "hearted-14",
    date: "2026-10-02",
    dateLabel: "2 Oct 2026",
    caption: "Morning at the beach",
    alt: "Appa standing on the beach with high-rises in the distance",
  },
  {
    file: "hearted-15",
    date: "2026-10-02",
    dateLabel: "2 Oct 2026",
    caption: "At the water’s edge",
    alt: "Appa walking toward the waves at sunrise",
  },
].map(({ file, ...memory }) => ({
  ...memory,
  src: `./assets/photos/${file}.webp`,
  thumb: `./assets/photos/${file}-thumb.webp`,
}));

// Replace paragraphs with your letter. Each string becomes one paragraph.
// Set draft to false when your real words are ready.
export const letter = {
  draft: true,
  salutation: "Dear Appa,",
  paragraphs: [
    "This is where my letter to you will go.",
    "A favourite memory. The little things I’m grateful for. A few words that are long overdue. There’s no perfect way to say it — just my own.",
    "Your real birthday letter is coming soon. This page is keeping its place.",
  ],
  closing: "With love,",
  signature: "Me",
};
