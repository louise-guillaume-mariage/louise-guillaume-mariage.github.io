// Everything you're likely to tweak lives here.
export const CONFIG = {
  coupleNames: "Louise & Guillaume",

  // The two faces to find in the crowd (files in assets/faces/). Swap freely.
  couple: {
    bride: "couple-bride.jpg",
    groom: "couple-groom.jpg",
  },

  // Start of the day, used for the countdown and the calendar export.
  // 15:30 matches the first item of the (provisional) programme.
  eventStart: "2027-06-05T15:30:00+02:00",
  eventEnd: "2027-06-06T06:00:00+02:00",

  venue: {
    name: "Château de Courbeville",
    address: "393 chemin de Courbeville, 69380 Chessy",
  },

  rsvp: {
    // Guests typing one of these in the name field get the +1 option (case and accents ignored).
    // The faces in faces.js PLUS_ONE get it too when they answer from the game.
    plusOneNames: ["gaspard", "julie timsit"],
    // Answers go to this Google Form (and its linked Sheet). Set to null for local-only mode.
    // Field ids come from the form's "pre-filled link" (entry.<id>).
    googleForm: {
      action: "https://docs.google.com/forms/d/e/1FAIpQLSdx37jP0FHIlJ6FM0MESOmEcF-Wiq4eniCG_fTK7IqvrMHH3Q/formResponse",
      fields: {
        nom: "entry.1956017581",
        email: "entry.1243750345",
        presence: "entry.1542191185",
        regimes: "entry.1558950696",
        allergies: "entry.1780384983",
        message: "entry.1450447267",
        nbPersonnes: "entry.920578669",
        accompagnants: "entry.121851907",
      },
    },
    // Alternative: URL of your own endpoint receiving the JSON payload (used if googleForm is null).
    endpoint: null,
  },
};
