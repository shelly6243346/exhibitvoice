(function (global) {
  function svg(inner, bg) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" role="img" aria-hidden="true">' +
      '<rect width="320" height="180" fill="' + (bg || "#e7dcc8") + '"/>' +
      inner +
      "</svg>"
    );
  }

  var art = {
    lantern: svg(
      '<rect x="118" y="28" width="84" height="110" rx="8" fill="#1b2a4a"/>' +
      '<rect x="132" y="46" width="56" height="62" rx="4" fill="#f0c36a"/>' +
      '<rect x="148" y="18" width="24" height="16" rx="3" fill="#c45c26"/>' +
      '<path d="M100 150h120" stroke="#1b2a4a" stroke-width="8" stroke-linecap="round"/>' +
      '<circle cx="160" cy="78" r="10" fill="#fff6d8"/>',
      "#d9c7a4"
    ),
    ledger: svg(
      '<rect x="70" y="30" width="180" height="124" rx="6" fill="#f4efe4" stroke="#1b2a4a" stroke-width="4"/>' +
      '<path d="M96 58h128M96 78h128M96 98h96M96 118h110" stroke="#8a6a3b" stroke-width="4"/>' +
      '<rect x="70" y="30" width="18" height="124" fill="#c45c26"/>',
      "#e8dcc4"
    ),
    pail: svg(
      '<path d="M96 70h128l-12 78H108z" fill="#8d9aa8" stroke="#1b2a4a" stroke-width="4"/>' +
      '<path d="M118 70c0-28 84-28 84 0" fill="none" stroke="#1b2a4a" stroke-width="6"/>' +
      '<rect x="124" y="96" width="72" height="10" fill="#c45c26"/>',
      "#d5cbb8"
    ),
    slate: svg(
      '<rect x="78" y="28" width="164" height="124" rx="8" fill="#2c3a32" stroke="#c4a46a" stroke-width="8"/>' +
      '<path d="M108 70h104M108 96h80M108 122h92" stroke="#e8efe8" stroke-width="4"/>',
      "#d7cbb3"
    ),
    map: svg(
      '<rect x="48" y="28" width="224" height="124" fill="#efe4c8" stroke="#1b2a4a" stroke-width="4"/>' +
      '<path d="M70 120c40-50 70-20 110-48 24-16 46-8 70 10" fill="none" stroke="#2f6a58" stroke-width="5"/>' +
      '<circle cx="118" cy="86" r="6" fill="#c45c26"/>' +
      '<circle cx="196" cy="70" r="6" fill="#c45c26"/>',
      "#e4d3b0"
    ),
    helmet: svg(
      '<path d="M78 118c8-58 156-58 164 0" fill="#9b2c2c" stroke="#1b2a4a" stroke-width="4"/>' +
      '<rect x="70" y="114" width="180" height="18" rx="6" fill="#1b2a4a"/>' +
      '<rect x="146" y="52" width="28" height="22" fill="#c4a46a"/>',
      "#e0d0b4"
    ),
    clock: svg(
      '<circle cx="160" cy="90" r="58" fill="#f4efe4" stroke="#1b2a4a" stroke-width="8"/>' +
      '<circle cx="160" cy="90" r="5" fill="#c45c26"/>' +
      '<path d="M160 90V52M160 90l28 16" stroke="#1b2a4a" stroke-width="5" stroke-linecap="round"/>',
      "#d8c7a6"
    ),
    catalog: svg(
      '<rect x="86" y="26" width="148" height="128" rx="4" fill="#f7f1e4" stroke="#1b2a4a" stroke-width="4"/>' +
      '<rect x="86" y="26" width="148" height="28" fill="#2f6a58"/>' +
      '<circle cx="128" cy="96" r="16" fill="#c45c26"/>' +
      '<circle cx="176" cy="108" r="12" fill="#c4a46a"/>' +
      '<path d="M112 136h96" stroke="#1b2a4a" stroke-width="4"/>',
      "#e6d7b8"
    )
  };

  function scriptPack(general, family, indepth) {
    return {
      general: { text: general, audience: "general" },
      family: { text: family, audience: "family" },
      indepth: { text: indepth, audience: "indepth" }
    };
  }

  var exhibits = [
    {
      id: "ex-lantern",
      title: "Harbor Lantern, 1894",
      location: "Maritime Gallery",
      category: "Object",
      notes: "This brass harbor lantern stood on the Millbrook pier from 1894 until the electric beacon was installed in 1928. Keepers filled the oil reservoir at dusk and trimmed the wick so boats could find the channel mouth. The dent on the left shutter came from the 1911 ice storm. The lantern is sample collection object ML-014.",
      visualDescription: "A brass lantern with a square glass chamber sits on a dark wooden base. A warm yellow glow fills the glass, and a small copper cap sits on top. One shutter on the left side is slightly bent.",
      status: "approved",
      artwork: art.lantern,
      artworkAlt: "Illustration of a brass harbor lantern",
      scripts: scriptPack(
        "Welcome to the Harbor Lantern of 1894. This brass light stood on the Millbrook pier until an electric beacon replaced it in 1928. Keepers filled the oil reservoir at dusk and trimmed the wick so boats could find the channel mouth. Look for the dent on the left shutter, left by the ice storm of 1911. The lantern is sample collection object ML-014.",
        "Here is a harbor lantern from 1894. At night, a keeper lit the oil lamp so boats could see the way into Millbrook. Can you find the bent shutter on the left? A winter storm bumped it in 1911. Imagine standing on the pier and watching the light shine across the water.",
        "The Harbor Lantern, sample object ML-014, is a pier light used from 1894 to 1928. Its brass body and glazed chamber were designed for a keeper who refueled the oil reservoir at dusk and trimmed the wick to keep a steady flame. When the electric beacon arrived in 1928, the lantern left active service. The dent on the left shutter is physical evidence of the 1911 ice storm, a reminder that harbor equipment recorded weather as well as work."
      ),
      updatedAt: "2026-12-12T15:00:00.000Z"
    },
    {
      id: "ex-ledger",
      title: "Canal Toll Ledger",
      location: "Archive Room",
      category: "Document",
      notes: "The canal toll ledger records boats that paid to pass the Millbrook lock in the 1880s. Clerks wrote the boat name, cargo, and fee in ink. Grain and lumber appear most often. The last pages are blank because rail freight took over many of the same loads. This ledger is sample document ML-022.",
      visualDescription: "An open ledger with a red cloth spine lies flat. Cream pages show ruled lines filled with dark handwritten entries. Several later pages are empty.",
      status: "approved",
      artwork: art.ledger,
      artworkAlt: "Illustration of an open canal toll ledger",
      scripts: scriptPack(
        "This canal toll ledger lists boats that paid to pass the Millbrook lock in the 1880s. Clerks wrote each boat name, cargo, and fee in ink. Grain and lumber appear most often. The last pages stay blank because rail freight later carried many of those loads. The ledger is sample document ML-022.",
        "This big book is a canal toll ledger. If a boat wanted to go through the lock, the clerk wrote its name and what it carried. Look for empty pages at the back. Those blank pages tell us that trains later took over much of the work.",
        "Sample document ML-022 is a working account of lock traffic in the 1880s. Each ink line joins a vessel, a cargo, and a fee, which lets a reader reconstruct what moved through Millbrook. Grain and lumber dominate the entries. The unused pages at the end are not missing records; they mark the decline of canal tolls as rail freight absorbed the same goods."
      ),
      updatedAt: "2026-12-12T15:10:00.000Z"
    },
    {
      id: "ex-pail",
      title: "Millworker's Lunch Pail",
      location: "Industry Hall",
      category: "Object",
      notes: "This tin lunch pail belonged to a spinner at the riverside textile mill. A worker carried tea in the lower tin and bread in the upper tray. The mill whistle set the meal break. The pail shows soot near the handle from the spinning room. It is sample object ML-031.",
      visualDescription: "A gray tin lunch pail with a curved handle stands upright. A copper-colored band circles the middle, and dark soot marks the handle.",
      status: "approved",
      artwork: art.pail,
      artworkAlt: "Illustration of a tin millworker lunch pail",
      scripts: scriptPack(
        "This tin lunch pail belonged to a spinner at the riverside textile mill. Tea traveled in the lower tin, and bread sat in the upper tray. The mill whistle set the meal break. Soot near the handle comes from the spinning room. The pail is sample object ML-031.",
        "Workers at the textile mill carried lunch in a tin pail like this one. Tea went in the bottom, and bread went on top. When the mill whistle blew, it was time to eat. Look at the dark marks near the handle. That soot came from the spinning room.",
        "Sample object ML-031 is a two-part tin lunch pail used by a mill spinner. The lower vessel held tea; the upper tray held bread. Meal time followed the mill whistle rather than a personal clock. Soot on the handle places the pail inside the spinning room and ties a private meal to the conditions of industrial work."
      ),
      updatedAt: "2026-12-13T10:00:00.000Z"
    },
    {
      id: "ex-map",
      title: "River Survey Map, 1872",
      location: "Map Room",
      category: "Map",
      notes: "Surveyors drew this 1872 map to mark sandbars, ferry landings, and the proposed mill race. The river is shown wider than it is today because later dredging narrowed the channel. Two red marks indicate ferry stairs. The map is sample object ML-040.",
      visualDescription: "A cream paper map shows a winding green river, two red landing marks, and handwritten labels along the banks.",
      status: "approved",
      artwork: art.map,
      artworkAlt: "Illustration of an 1872 river survey map",
      scripts: scriptPack(
        "Surveyors drew this 1872 map to mark sandbars, ferry landings, and the proposed mill race. The river looks wider here than it does today because later dredging narrowed the channel. Two red marks show the ferry stairs. This is sample object ML-040.",
        "This old map shows the river in 1872. People used ferries to cross, and the red dots mark the stairs down to the boats. The river looks wide because people later dug the channel deeper and narrower.",
        "The 1872 river survey, sample object ML-040, records sandbars, ferry landings, and a proposed mill race before later engineering changed the channel. The drawn width of the river is evidence of conditions before dredging. The two red marks locate ferry stairs and help a visitor connect the paper survey to movement across the water."
      ),
      updatedAt: "2026-12-13T11:20:00.000Z"
    },
    {
      id: "ex-clock",
      title: "Millbrook Depot Clock",
      location: "Transportation Hall",
      category: "Object",
      notes: "The depot clock hung above the ticket window and set the town's public time. Station staff wound it each Monday. The minute hand was replaced after a 1906 repair, so it does not match the original hour hand. The clock is sample object ML-055.",
      visualDescription: "A round cream clock face with a dark rim hangs against a plain wall. Black hands point near ten past ten, and a small copper center pin holds the hands.",
      status: "approved",
      artwork: art.clock,
      artworkAlt: "Illustration of a round depot clock",
      scripts: scriptPack(
        "The depot clock hung above the ticket window and set the town's public time. Station staff wound it each Monday. After a repair in 1906, the minute hand was replaced and no longer matches the original hour hand. The clock is sample object ML-055.",
        "This clock used to hang in the train station. People checked it before they bought a ticket. Every Monday, station staff wound it so the town would share the same time. Look closely: the minute hand is a later replacement.",
        "Sample object ML-055 is the Millbrook depot clock, a public timekeeper placed above the ticket window. Weekly winding by station staff made railway time visible to the town. The unmatched minute hand records a 1906 repair and shows how working objects accumulate later parts while remaining in civic use."
      ),
      updatedAt: "2026-12-14T09:00:00.000Z"
    },
    {
      id: "ex-slate",
      title: "Schoolhouse Slate",
      location: "Education Gallery",
      category: "Object",
      notes: "Pupils at the one-room school used this slate for arithmetic and spelling. A child wrote with a slate pencil and wiped the surface with a damp cloth. The wooden frame is worn at the lower corner where generations of hands held it. This slate is sample object ML-048 and is still in review.",
      visualDescription: "A dark green slate in a worn wooden frame shows faint white practice lines and a few leftover chalk-like marks.",
      status: "review",
      artwork: art.slate,
      artworkAlt: "Illustration of a framed schoolhouse slate",
      scripts: scriptPack(
        "Pupils at the one-room school used this slate for arithmetic and spelling. A child wrote with a slate pencil and wiped the surface with a damp cloth. The wooden frame is worn at the lower corner. This slate is sample object ML-048.",
        "Children wrote on this slate instead of paper. They used a slate pencil, then wiped the board clean with a damp cloth. Feel the story with your eyes: the wooden frame is worn where many hands held it.",
        "Sample object ML-048 is a schoolhouse slate from the one-room school. Reusable writing surfaces reduced the cost of paper and made daily practice visible to the teacher. Wear on the lower corner of the frame is physical evidence of repeated handling. The exhibit remains in review pending a final label check."
      ),
      updatedAt: "2026-12-15T13:40:00.000Z"
    },
    {
      id: "ex-catalog",
      title: "Seed Catalog, 1911",
      location: "Agriculture Alcove",
      category: "Document",
      notes: "The 1911 seed catalog advertised beans, squash, and flower packets to farms around Millbrook. Mail orders left from the depot on Tuesdays. A penciled check mark beside the bean page shows that a local household used this copy. The catalog is sample document ML-061 and is in review.",
      visualDescription: "A paper catalog with a green title band lies open. Simple drawings of round vegetables appear on the cream page, and a faint pencil mark sits in the margin.",
      status: "review",
      artwork: art.catalog,
      artworkAlt: "Illustration of a 1911 seed catalog",
      scripts: scriptPack(
        "The 1911 seed catalog advertised beans, squash, and flower packets to farms around Millbrook. Mail orders left from the depot on Tuesdays. A penciled check mark beside the bean page shows that a household used this copy. The catalog is sample document ML-061.",
        "Farmers and gardeners ordered seeds from catalogs like this one. In 1911, you could send away for beans, squash, and flowers. Look for the pencil mark. Someone in Millbrook used this very copy.",
        "Sample document ML-061 is a 1911 seed catalog that linked rural households to mail-order agriculture. Tuesday depot shipments carried the orders out of town. The penciled check on the bean page turns a printed advertisement into evidence of local use."
      ),
      updatedAt: "2026-12-15T14:05:00.000Z"
    },
    {
      id: "ex-helmet",
      title: "Volunteer Fire Helmet",
      location: "Civic Gallery",
      category: "Object",
      notes: "Volunteer firefighters wore this leather helmet at the 1902 warehouse fire on Dock Street. The brass front plate is missing its original number. Smoke staining remains inside the brim. The helmet is sample object ML-070 and is still a draft.",
      visualDescription: "A red leather fire helmet with a wide brim sits on a stand. A brass plate is fixed to the front, and the inner brim shows dark smoke stains.",
      status: "draft",
      artwork: art.helmet,
      artworkAlt: "Illustration of a red volunteer fire helmet",
      scripts: scriptPack(
        "Volunteer firefighters wore this leather helmet at the 1902 warehouse fire on Dock Street. The brass front plate is missing its original number. Smoke staining remains inside the brim. The helmet is sample object ML-070.",
        "This red helmet belonged to a volunteer firefighter. In 1902 there was a warehouse fire on Dock Street. Look inside the brim for dark smoke stains. The number plate on the front is no longer complete.",
        "Sample object ML-070 is a volunteer fire helmet associated with the 1902 Dock Street warehouse fire. The missing number on the brass plate limits identification of the wearer. Smoke staining inside the brim is material evidence of heat and smoke exposure during service."
      ),
      updatedAt: "2026-12-16T16:10:00.000Z"
    }
  ];

  var tours = [
    {
      id: "tour-hour",
      title: "Millbrook in One Hour",
      summary: "A short route through harbor, canal, mill, river, and depot stories.",
      audience: "general",
      stopIds: ["ex-lantern", "ex-ledger", "ex-pail", "ex-map", "ex-clock"],
      updatedAt: "2026-12-16T17:00:00.000Z"
    },
    {
      id: "tour-family",
      title: "Family Saturday",
      summary: "A shorter visit with family narration at three approved stops.",
      audience: "family",
      stopIds: ["ex-lantern", "ex-pail", "ex-clock"],
      updatedAt: "2026-12-16T17:10:00.000Z"
    },
    {
      id: "tour-work",
      title: "Work and Water",
      summary: "An in-depth route about labor, shipping, and the river.",
      audience: "indepth",
      stopIds: ["ex-ledger", "ex-pail", "ex-map", "ex-lantern"],
      updatedAt: "2026-12-16T17:20:00.000Z"
    }
  ];

  var feedback = [
    {
      id: "fb-1",
      tourId: "tour-hour",
      rating: 5,
      comment: "The transcript helped me follow the lantern stop while the gallery was noisy.",
      source: "sample",
      createdAt: "2026-12-18T18:00:00.000Z"
    },
    {
      id: "fb-2",
      tourId: "tour-family",
      rating: 4,
      comment: "Family wording was easy to share with a child, and the larger text option was useful.",
      source: "sample",
      createdAt: "2026-12-19T15:30:00.000Z"
    },
    {
      id: "fb-3",
      tourId: "tour-work",
      rating: 4,
      comment: "I wanted a little more on the mill race, and the question box said the notes did not cover it.",
      source: "sample",
      createdAt: "2026-12-20T11:10:00.000Z"
    }
  ];

  var activity = [
    { id: "act-1", text: "Sample tour “Millbrook in One Hour” was saved.", at: "2026-12-16T17:00:00.000Z" },
    { id: "act-2", text: "Schoolhouse Slate moved to in review.", at: "2026-12-15T13:40:00.000Z" },
    { id: "act-3", text: "Harbor Lantern narration was approved.", at: "2026-12-12T15:00:00.000Z" },
    { id: "act-4", text: "Sample museum data loaded for Millbrook County Historical Museum.", at: "2026-12-12T14:00:00.000Z" }
  ];

  global.ExhibitSample = {
    museum: {
      name: "Millbrook County Historical Museum",
      tagline: "Fictional sample museum for the ExhibitVoice prototype",
      city: "Millbrook"
    },
    exhibits: exhibits,
    tours: tours,
    feedback: feedback,
    activity: activity
  };
})(window);
