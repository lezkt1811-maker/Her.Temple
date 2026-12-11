/* The Ancient Women's Healing Circle — roster, lore and riddles.
 * Seats run in true-sky order around the wheel. Ophiuchus holds the 13th house.
 * `start` is the J2000 ecliptic longitude (degrees) where the Sun enters each
 * constellation along the ecliptic (IAU boundaries).
 */
const CHART_URL = "https://starchart13.com/?utm_source=her-temple&utm_medium=game&utm_campaign=healing-circle";

const HEALERS = [
  {
    id: "ignis", seat: 1, name: "Ignis", title: "the Kindler",
    sign: "Aries", glyph: "♈︎", dates: "Apr 18 – May 13", start: 29.09,
    house: 1, houseTheme: "Body & Self",
    art: "Life-force & blood medicine",
    tree: "Rowan", relic: "Ember Stone", relicIcon: "🔥", color: "#ff7a4d",
    fragment: "The first stone is warm to the touch. Carved beneath a ram's horns: “When the people grew cold and forgot their own strength, she knelt at the hearth and breathed. Where her breath fell, blood quickened and courage returned.”",
    riddle: {
      q: "I am smallest at birth and greatest when fed. Give me breath and I rise; starve me and I sleep in the ash. What did she tend?",
      options: ["The hearth-flame", "The river", "The moon"], answer: 0,
      hint: "Look to the ash. What sleeps there?"
    },
    awaken: "Ignis rises, eyes like coals. “You still carry fire. Never let them tell you otherwise.”",
    gift: "You restore vitality. Others feel braver simply standing near you.",
    shadow: "Burning out by giving your fire to everyone but yourself.",
    keywords: "courage · vitality · the spark"
  },
  {
    id: "melissa", seat: 2, name: "Melissa", title: "the Bee Mother",
    sign: "Taurus", glyph: "♉︎", dates: "May 13 – Jun 21", start: 53.47,
    house: 2, houseTheme: "Nourishment & Worth",
    art: "Food, honey & earth medicine",
    tree: "Linden", relic: "Golden Honeycomb", relicIcon: "🍯", color: "#f5b942",
    fragment: "Wax still clings to this fragment. Its edge is cut in perfect hexagons: “She fed the starving ones slowly, spoon by spoon, until their bodies remembered they were worthy of sweetness.”",
    riddle: {
      q: "Ten thousand daughters, one mother. We turn flowers into gold that never spoils. Who are her people?",
      options: ["The ants", "The bees", "The stars"], answer: 1,
      hint: "Gold that never spoils: it has been found in ancient tombs, still sweet."
    },
    awaken: "Melissa hums, and the air hums back. “Eat. Rest. You are allowed to be nourished.”",
    gift: "You heal through steadiness, comfort and the body's simple pleasures.",
    shadow: "Holding on too tightly to what once kept you safe.",
    keywords: "nourishment · patience · sweetness"
  },
  {
    id: "sona", seat: 3, name: "Sona", title: "the Twin Voice",
    sign: "Gemini", glyph: "♊︎", dates: "Jun 21 – Jul 20", start: 90.43,
    house: 3, houseTheme: "Voice & Breath",
    art: "Voice, breath & frequency healing",
    tree: "Aspen", relic: "Silver Bell", relicIcon: "🔔", color: "#8fd3ff",
    fragment: "Two mouths are carved on this stone, one open and one closed: “She sang in two voices at once, one for the body, one for the soul. The sick ones breathed in time with her and were made whole.”",
    riddle: {
      q: "Before every song, I wait. Speak my name and I vanish. What is the first thing a healer of voice must honor?",
      options: ["Silence", "Echo", "Shadow"], answer: 0,
      hint: "You break it the moment you say it."
    },
    awaken: "Sona laughs, and the laugh is a chord. “Your voice was never too much. Use it.”",
    gift: "Your words, breath and sound shift the energy of any room.",
    shadow: "Scattering your voice so widely that your own truth goes unspoken.",
    keywords: "voice · curiosity · resonance"
  },
  {
    id: "amma", seat: 4, name: "Amma", title: "the Moon-Grandmother",
    sign: "Cancer", glyph: "♋︎", dates: "Jul 20 – Aug 10", start: 118.26,
    house: 4, houseTheme: "Roots & Lineage",
    art: "Ancestral memory & womb healing",
    tree: "Willow", relic: "Moon Cord", relicIcon: "🌙", color: "#c9d6ff",
    fragment: "A braided cord is pressed into the clay beside a crab's claw: “She caught every child of the village. She knew which wounds were new, and which had been passed hand to hand for seven generations.”",
    riddle: {
      q: "I was here before your mother's mother. You carry me in your blood though we have never met. What did she mend?",
      options: ["The tides", "A stranger's debt", "The ancestral line"], answer: 2,
      hint: "Think of those who came before you."
    },
    awaken: "Amma folds you into her shawl. “What you inherited, you can heal. It stops with you.”",
    gift: "You hold space like a home. You can heal old family patterns.",
    shadow: "Mothering everyone else while your own inner child waits.",
    keywords: "lineage · protection · belonging"
  },
  {
    id: "solenne", seat: 5, name: "Solenne", title: "the Lion-Hearted",
    sign: "Leo", glyph: "♌︎", dates: "Aug 10 – Sep 16", start: 138.18,
    house: 5, houseTheme: "Joy & Creation",
    art: "Heart medicine: grief into joy",
    tree: "Oak", relic: "Sun Disc", relicIcon: "☀️", color: "#ffd166",
    fragment: "This shard blazes with gold leaf, a lion's mane around a heart: “When the people forgot how to laugh, she danced in the square until even the grieving ones joined her.”",
    riddle: {
      q: "The more of me you give away, the more of me you have. What did she pour from her heart?",
      options: ["Gold", "Love", "Time"], answer: 1,
      hint: "Gold and time run out when you spend them. This does not."
    },
    awaken: "Solenne roars, and it sounds like laughter. “Your joy is medicine. Stop hiding it.”",
    gift: "You heal hearts through warmth, play, art and delight.",
    shadow: "Dimming your light so others feel comfortable.",
    keywords: "joy · heart · creative fire"
  },
  {
    id: "eve", seat: 6, name: "Eve", title: "Keeper of the Garden",
    sign: "Virgo", glyph: "♍︎", dates: "Sep 16 – Oct 30", start: 174.15,
    house: 6, houseTheme: "Daily Care & Service",
    art: "Herbal & botanical alchemy",
    tree: "Apple", relic: "Apple Seed", relicIcon: "🍎", color: "#7ddc8a",
    fragment: "Vines are carved around a woman holding a fruit, her eyes open: “They called her the cause of the fall. But she only wanted to know. She learned every root and leaf in the garden, and what each one could heal.”",
    riddle: {
      q: "They blamed me for the fall, yet a hidden star sleeps in my heart. Cut me crosswise to see it. What do I bear?",
      options: ["The apple", "The fig", "The pomegranate"], answer: 0,
      hint: "Slice it across the middle and the seeds form a five-pointed star."
    },
    awaken: "Eve presses a seed into your palm. “Knowledge was never the sin. Tend what you know.”",
    gift: "You heal through daily rituals, plants, precision and devoted care.",
    shadow: "Perfecting everything except permission to rest.",
    keywords: "knowledge · herbs · devotion"
  },
  {
    id: "aequa", seat: 7, name: "Aequa", title: "the Scale-Bearer",
    sign: "Libra", glyph: "♎︎", dates: "Oct 30 – Nov 23", start: 218.04,
    house: 7, houseTheme: "Relationship & Harmony",
    art: "Nervous system & somatic restoration",
    tree: "Ash", relic: "Balance Stone", relicIcon: "⚖️", color: "#f2a7d8",
    fragment: "Two pans of a scale hang level above a resting body: “When terror lived in the people's bones, she laid her hands on them and listened until their bodies remembered they were safe.”",
    riddle: {
      q: "Two branches of one tree: one cries “run,” one whispers “rest.” Heal the body by restoring what between them?",
      options: ["Speed", "Balance", "Silence"], answer: 1,
      hint: "Look at the relic she carries."
    },
    awaken: "Aequa exhales slowly, and your shoulders drop. “You are safe now. Your body can stop guarding.”",
    gift: "You calm nervous systems. People feel safe and regulated near you.",
    shadow: "Keeping the peace at the cost of your own truth.",
    keywords: "safety · harmony · regulation"
  },
  {
    id: "lilith", seat: 8, name: "Lilith", title: "the Night Mother",
    sign: "Scorpius", glyph: "♏︎", dates: "Nov 23 – Nov 29", start: 241.15,
    house: 8, houseTheme: "Shadow & Transformation",
    art: "Shadow & trauma transmutation",
    tree: "Blackthorn", relic: "Obsidian Mirror", relicIcon: "🪞", color: "#b46cff",
    fragment: "This shard is black glass, cold and gleaming. Wings spread above a scorpion: “She refused to kneel, and so they wrote her as a demon. In the dark she waited for those who had been cast out, and taught them their wounds were doorways.”",
    riddle: {
      q: "I follow you in the light and swallow you in the dark. Turn and face me, and I lose my power to frighten. What did she teach the exiled to meet?",
      options: ["The wolf", "The night", "Their own shadow"], answer: 2,
      hint: "It is always attached to you."
    },
    awaken: "Lilith's eyes open, and she smiles. “What they called your darkness is your power. Take it back.”",
    gift: "You go where others fear to go and turn trauma into power.",
    shadow: "Staying in the underworld long after the lesson is learned.",
    keywords: "sovereignty · shadow · reclamation"
  },
  {
    id: "ophira", seat: 9, name: "Ophira", title: "the Serpent Healer",
    sign: "Ophiuchus", glyph: "\u26CE\uFE0E", dates: "Nov 29 – Dec 17", start: 247.70,
    house: 13, houseTheme: "Rebirth Beyond Endings",
    art: "Venom & serpent medicine",
    tree: "Yew", relic: "Serpent Staff", relicIcon: "🐍", color: "#4fe0b6",
    fragment: "A woman is carved holding a staff, a serpent coiled around it from root to crown: “When the fever came, the others ran from the snakes. She walked toward them. She learned that the bite which kills can also be the cure, and she carried the serpent's wisdom back to the people.”",
    riddle: {
      q: "The same drop that kills can cure. What decides which one it becomes?",
      options: ["The dose", "The poison", "The serpent"], answer: 0,
      hint: "It is not what you give, but how much."
    },
    awaken: "Ophira lifts her staff, and the serpent turns its head to look at you. “Every ending sheds a skin. What tried to destroy you can become your medicine.”",
    gift: "You regenerate. You take what poisoned you and make it a cure.",
    shadow: "Shedding skin after skin, never resting in who you've become.",
    keywords: "regeneration · healing · rebirth"
  },
  {
    id: "artemisia", seat: 10, name: "Artemisia", title: "the Far-Seer",
    sign: "Sagittarius", glyph: "♐︎", dates: "Dec 17 – Jan 20", start: 266.30,
    house: 9, houseTheme: "Vision & Pilgrimage",
    art: "Dream & vision medicine",
    tree: "Hazel", relic: "Dream Arrow", relicIcon: "🏹", color: "#ff9f6e",
    fragment: "An archer aims at a star, a sprig of mugwort tucked behind her ear: “She sent the lost ones into the wild with a single instruction: sleep beneath the open sky, and bring me your dreams.”",
    riddle: {
      q: "Each night you travel without moving, see without eyes, and return with a message. What did she read?",
      options: ["Dreams", "Maps", "Arrows"], answer: 0,
      hint: "Mugwort is the herb people put under the pillow."
    },
    awaken: "Artemisia lowers her bow. “The path is not lost. You simply haven't dreamed it yet.”",
    gift: "You see the bigger picture and guide others toward meaning.",
    shadow: "Always seeking the horizon, never arriving home.",
    keywords: "vision · freedom · meaning"
  },
  {
    id: "petra", seat: 11, name: "Petra", title: "the Mountain Mother",
    sign: "Capricornus", glyph: "♑︎", dates: "Jan 20 – Feb 16", start: 299.71,
    house: 10, houseTheme: "Structure & Legacy",
    art: "Boundary & protection magic",
    tree: "Pine", relic: "Mountain Key", relicIcon: "🗝️", color: "#b8a68f",
    fragment: "This stone is heavier than the rest. A sea-goat climbs a mountain: “She set the bones of the broken and drew circles of salt around the frightened, and nothing uninvited could cross.”",
    riddle: {
      q: "Say yes to everything and I crumble. Say no with love and I stand. What did she teach?",
      options: ["A bridge", "A boundary", "A mountain"], answer: 1,
      hint: "Remember the circle of salt."
    },
    awaken: "Petra plants her staff, and the ground steadies. “No is a complete sentence. Let it protect you.”",
    gift: "You build strong foundations and protect what is sacred.",
    shadow: "Building walls so high that love can't get in.",
    keywords: "boundaries · strength · legacy"
  },
  {
    id: "nerys", seat: 12, name: "Nerys", title: "the Water-Bearer",
    sign: "Aquarius", glyph: "♒︎", dates: "Feb 16 – Mar 11", start: 327.89,
    house: 11, houseTheme: "Community & Future",
    art: "Cleansing & circle healing",
    tree: "Alder", relic: "Water Jar", relicIcon: "🏺", color: "#5ec8ff",
    fragment: "Waves pour from a tilted jar onto a ring of figures: “She did not heal one at a time. She gathered them in a circle, poured clear water over their joined hands, and they healed one another.”",
    riddle: {
      q: "One drop alone dries in the sun. Together we carve canyons. What heals the many?",
      options: ["The storm", "The crown", "The circle"], answer: 2,
      hint: "You are restoring one right now."
    },
    awaken: "Nerys pours water over your hands. “You were never meant to heal alone.”",
    gift: "You heal communities and clear stuck energy, and you see what could be.",
    shadow: "Caring for humanity while keeping individuals at a distance.",
    keywords: "community · clearing · the future"
  },
  {
    id: "marina", seat: 13, name: "Marina", title: "the Tide-Dreamer",
    sign: "Pisces", glyph: "♓︎", dates: "Mar 11 – Apr 18", start: 351.57,
    house: 12, houseTheme: "Surrender & Thresholds",
    art: "Sleep, compassion & threshold care",
    tree: "Elder", relic: "Tide Pearl", relicIcon: "🐚", color: "#9aa8ff",
    fragment: "Two fish circle a sleeping woman. The stone feels damp: “She sat with the dying and the newly born, for both stand at the same door. She taught them to stop fighting the current.”",
    riddle: {
      q: "To float, you must do the one thing the drowning cannot. What is it?",
      options: ["Fight harder", "Let go", "Swim faster"], answer: 1,
      hint: "The sea holds up those who stop struggling."
    },
    awaken: "Marina's voice sounds like the tide. “Rest. Surrender is not defeat. It is trust.”",
    gift: "You offer deep compassion. You guide people through endings and thresholds.",
    shadow: "Dissolving into others' pain until you lose your own shape.",
    keywords: "compassion · surrender · dreams"
  }
];
