// The questions for Higher / Lower: subjects of 10 facts, all in the same unit. Any fact can open a round or be voted on.
// To add more, add lines here. Nothing else needs to change. test/higher-lower.test.js checks the rules below.
//   - Look every number up. Put where it came from and the day it was checked next to it.
//   - Prefer numbers that don't change. Leave out any that good sources disagree on enough to change an answer.
//   - item is what people read in 4 seconds, so 5 words at most. ask is the same thing as a question.
//   - Two facts closer than CLOSE in rules.js never follow each other, so a few near misses in a subject are fine.
//   - Plain words, and things people anywhere have heard of.
const CHECKED = '2026-12-29'; // give later facts their own date
const fact = (item, ask, value, source, checked = CHECKED) => ({ item, ask, value, source, checked });

export const SUBJECTS = [
  { id: 'tall', name: 'How tall?', unit: 'metres', more: 'taller', less: 'shorter', facts: [
    fact('Mount Everest', 'How tall is Mount Everest, in metres?', 8_849, 'https://www.npr.org/2020/12/08/944152693/everest-gets-a-growth-spurt-as-china-nepal-revise-official-elevation-upward'),
    fact('Mount Kilimanjaro', 'How tall is Mount Kilimanjaro, in metres?', 5_895, 'https://whc.unesco.org/en/list/403'), // later surveys say up to 7 metres less
    fact('Mount Fuji', 'How tall is Mount Fuji, in metres?', 3_776, 'https://web-japan.org/atlas/nature/nat06.html'),
    fact('Angel Falls', 'How tall is Angel Falls, the tallest waterfall, in metres?', 979, 'https://www.guinnessworldrecords.com/world-records/highest-waterfall-'), // top to bottom. The longest single drop is 807
    fact('The Burj Khalifa', 'How tall is the Burj Khalifa, in Dubai, in metres?', 828, 'https://www.skyscrapercenter.com/building/burj-khalifa/3'),
    fact('The Eiffel Tower', 'How tall is the Eiffel Tower, in metres?', 330, 'https://www.toureiffel.paris/en/news/history-and-culture/300-330-meters-story-towers-height'),
    fact('The Golden Gate Bridge', 'How tall is the Golden Gate Bridge, in metres?', 227, 'https://goldengate.org/bridge/history-research/statistics-data/design-construction-stats'), // its towers, above the water
    fact('Big Ben’s tower', 'How tall is Big Ben’s tower, in metres?', 96, 'https://www.parliament.uk/about/living-heritage/building/palace/big-ben/facts-figures'),
    fact('The Leaning Tower of Pisa', 'How tall is the Leaning Tower of Pisa, in metres?', 56, 'https://en.wikipedia.org/wiki/Leaning_Tower_of_Pisa'), // 55.86 on the low side, 56.67 on the high side
    fact('The Hollywood Sign', 'How tall is the Hollywood Sign, in metres?', 14, 'https://www.smithsonianmag.com/history/the-hidden-history-of-the-hollywood-sign-180982518/'), // 45 feet
  ] },
  { id: 'far', name: 'How far?', unit: 'km', more: 'further', less: 'nearer', facts: [
    fact('To the Moon', 'How far away is the Moon, in km?', 384_400, 'https://spaceplace.nasa.gov/moon-distance/en/'), // on average
    fact('To the Sun', 'How far away is the Sun, in km?', 149_600_000, 'https://ssd.jpl.nasa.gov/glossary/au.html'), // on average
    fact('Once around the Earth', 'How far is it around the Earth, in km?', 40_075, 'https://www.space.com/17638-how-big-is-earth.html'), // at the equator
    fact('The Great Wall of China', 'How long is the whole Great Wall of China, in km?', 21_196, 'https://www.cbc.ca/news/world/great-wall-of-china-even-longer-than-previously-thought-1.1263111'), // with every branch
    fact('Moscow to Vladivostok by train', 'How far is it from Moscow to Vladivostok by train, in km?', 9_289, 'https://structurae.net/en/structures/trans-siberian-railway'),
    fact('The River Nile', 'How long is the River Nile, in km?', 6_650, 'https://www.worldatlas.com/rivers/nile-river.html'), // some measure up to 6,853
    fact('Route 66', 'How long was Route 66, across America, in km?', 3_940, 'https://en.wikipedia.org/wiki/U.S._Route_66'),
    fact('The Suez Canal', 'How long is the Suez Canal, in km?', 193, 'https://en.wikipedia.org/wiki/Suez_Canal'),
    fact('A marathon', 'How long is a marathon, in km?', 42, 'https://worldathletics.org/disciplines/road-running/marathon'), // 42.195
    fact('Down to the deepest ocean', 'How deep is the deepest part of the ocean, in km?', 11, 'https://oceanexplorer.noaa.gov/?p=1795'), // 10,935 metres
  ] },
  { id: 'old', name: 'How long ago?', unit: 'years ago', more: 'longer ago', less: 'more recent', facts: [
    fact('The universe began', 'How many years ago did the universe begin?', 13_800_000_000, 'https://www.esa.int/Science_Exploration/Space_Science/Planck/Planck_science_highlights'),
    fact('The Earth formed', 'How many years ago did the Earth form?', 4_540_000_000, 'https://pubs.usgs.gov/gip/geotime/age.html'),
    fact('The first dinosaurs', 'How many years ago did the first dinosaurs live?', 240_000_000, 'https://www.nhm.ac.uk/discover/the-triassic-period-the-rise-of-the-dinosaurs.html'), // 230 to 247 million
    fact('The dinosaurs died out', 'How many years ago did the dinosaurs die out?', 66_000_000, 'https://www.nhm.ac.uk/discover/how-an-asteroid-caused-extinction-of-dinosaurs.html'),
    fact('The first people like us', 'How many years ago did the first people like us live?', 300_000, 'https://www.smithsonianmag.com/science-nature/essential-timeline-understanding-evolution-homo-sapiens-180976807/'),
    fact('The last Neanderthals', 'How many years ago did the Neanderthals die out?', 40_000, 'https://www.nhm.ac.uk/discover/who-were-the-neanderthals.html'),
    fact('The last ice age ended', 'How many years ago did the last ice age end?', 11_700, 'https://en.wikipedia.org/wiki/Holocene'),
    fact('Stonehenge was started', 'How many years ago was Stonehenge started?', 5_000, 'https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/history/'),
    fact('The last woolly mammoths', 'How many years ago did the last woolly mammoths die?', 4_000, 'https://www.helsinki.fi/en/luomus/news/last-mammoths-died-remote-island'),
    fact('A volcano buried Pompeii', 'How many years ago did a volcano bury Pompeii?', 1_950, 'https://whc.unesco.org/en/list/829'), // the year 79, so right to within a few years until about 2040
  ] },
  { id: 'fast', name: 'How fast?', unit: 'km an hour', more: 'faster', less: 'slower', facts: [
    fact('Light', 'How fast is light, in km an hour?', 1_079_252_849, 'https://physics.nist.gov/cuu/Constants/Value/c.html'),
    fact('NASA’s probe to the Sun', 'How fast did NASA’s probe fly past the Sun, in km an hour?', 692_000, 'https://www.guinnessworldrecords.com/world-records/66135-fastest-spacecraft-speed'),
    fact('The Earth around the Sun', 'How fast does the Earth go around the Sun, in km an hour?', 107_000, 'https://space.com/33527-how-fast-is-earth-moving.html'),
    fact('The Space Station', 'How fast does the Space Station fly, in km an hour?', 28_000, 'https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/International_Space_Station/Where_is_the_International_Space_Station'), // 27,700 to 28,800
    fact('The Moon around the Earth', 'How fast does the Moon go around the Earth, in km an hour?', 3_680, 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html'),
    fact('Concorde', 'How fast did Concorde fly, in km an hour?', 2_179, 'https://www.heritageconcorde.com/airframe-performance'),
    fact('Sound', 'How fast is sound, in km an hour?', 1_235, 'https://en.wikipedia.org/wiki/Speed_of_sound'), // in air at 20 degrees
    fact('A jumbo jet', 'How fast does a jumbo jet fly, in km an hour?', 910, 'https://en.wikipedia.org/wiki/Boeing_747-400'), // 907 to 920
    fact('The fastest tennis serve', 'How fast was the fastest tennis serve, in km an hour?', 263, 'https://www.guinnessworldrecords.com/world-records/fastest-serve-of-a-tennis-ball-(male)'),
    fact('Usain Bolt', 'How fast did Usain Bolt run at his fastest, in km an hour?', 45, 'https://olympics.com/en/news/usain-bolt-record-world-champion-athlete-fastest-man-olympics-sprinter-100m-200m'), // 44.72
  ] },
  { id: 'big', name: 'How big?', unit: 'square km', more: 'bigger', less: 'smaller', facts: [
    fact('Russia', 'How big is Russia, in square km?', 17_098_242, 'https://www.cia.gov/the-world-factbook/about/archives/2023/countries/russia'),
    fact('Australia', 'How big is Australia, in square km?', 7_688_287, 'https://www.ga.gov.au/scientific-topics/national-location-information/dimensions/area-of-australia-states-and-territories'),
    fact('India', 'How big is India, in square km?', 3_287_263, 'https://www.indexmundi.com/india/area.html'),
    fact('Greenland', 'How big is Greenland, in square km?', 2_166_086, 'https://www.worldatlas.com/articles/what-is-the-largest-island-in-the-world.html'),
    fact('Egypt', 'How big is Egypt, in square km?', 1_001_450, 'https://www.cia.gov/the-world-factbook/about/archives/2023/countries/egypt'),
    fact('Japan', 'How big is Japan, in square km?', 377_975, 'https://www.japan.go.jp/japan/'),
    fact('Iceland', 'How big is Iceland, in square km?', 103_000, 'https://www.cia.gov/the-world-factbook/about/archives/2022/countries/iceland/'),
    fact('Jamaica', 'How big is Jamaica, in square km?', 10_991, 'https://www.cia.gov/the-world-factbook/about/archives/2021/static/62fe3324c63884fc349f66afd59b7c47/JM-summary.pdf'),
    fact('Malta', 'How big is Malta, in square km?', 316, 'https://www.cia.gov/the-world-factbook/about/archives/2023/countries/malta'),
    fact('Monaco', 'How big is Monaco, in square km?', 2, 'https://www.cia.gov/the-world-factbook/about/archives/2023/countries/monaco'), // 2.08
  ] },
];
