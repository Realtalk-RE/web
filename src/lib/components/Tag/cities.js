/**
 * Market identity for city tags — canvas artboard 11 "City tags". Each market has one ink
 * color (its tag tint is that ink at 10%) and a small line skyline. This is the documented
 * carve-out from rule 05, same as the illustrated category icons: city colors live here,
 * never in app code.
 */
export const cities = {
  PHX: {
    ink: "#C2621B",
    paths: [
      "M10 21V5a2 2 0 0 1 4 0v16",
      "M10 13H8a2 2 0 0 1-2-2V8",
      "M14 11h2a2 2 0 0 0 2-2V7",
      "M3 21h18",
    ],
  },
  AUS: {
    ink: "#B3452F",
    paths: [
      "M4 21h16",
      "M5 21v-7h14v7",
      "M7 14v-2a5 5 0 0 1 10 0v2",
      "M12 7V3M8 21v-4M12 21v-4M16 21v-4",
    ],
  },
  DFW: {
    ink: "#1F7A6B",
    paths: [
      "M8 6a4 4 0 1 0 8 0a4 4 0 1 0-8 0",
      "M11 10v11M13 10v11",
      "M4 21h16",
      "M3 21v-5h4v5M17 21v-7h4v7",
    ],
  },
  IND: {
    ink: "#3A7335",
    paths: ["M12 2l1.5 4v12h-3V6z", "M8 18h8v3H8z", "M4 21h16"],
  },
  LAS: {
    ink: "#7A4BB0",
    paths: [
      "M12 3l2 5h5l-4 3.5 1.5 5.5L12 14l-4.5 3 1.5-5.5L5 8h5z",
      "M4 21h16",
    ],
  },
  US: {
    ink: "#3C3B6E",
    flag: true,
    paths: [],
  },
};
