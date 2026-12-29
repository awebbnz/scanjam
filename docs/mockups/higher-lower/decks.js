// Sample decks for the mock-up only. The numbers are from memory and rounded, so check every one before a real game uses it.
// first: the question everyone builds an answer to. then: [item, value], which start easy and get closer together.
export const DECKS = [
  { name: 'How far?', unit: 'km', more: 'further', less: 'nearer', first: ['How far away is the Moon, in km?', 'The Moon', 384_400], then: [
    ['Once around the Earth', 40_000], ['The Sun', 150_000_000], ['Mars, at its closest', 55_000_000], ['London to Sydney', 17_000], ['The Great Wall of China, end to end', 21_000], ['The River Nile, end to end', 6_650],
    ['The Space Station, straight up', 400], ['London to Paris', 340], ['The Channel Tunnel', 50], ['A marathon', 42]] },
  { name: 'How long ago?', unit: 'years ago', more: 'longer ago', less: 'more recent', first: ['How many years ago did the dinosaurs die out?', 'The last dinosaurs', 66_000_000], then: [
    ['The Earth formed', 4_500_000_000], ['The first people like us', 300_000], ['The Great Pyramid was built', 4_600], ['The last ice age ended', 11_700], ['Rome’s Colosseum was built', 1_950], ['The last woolly mammoths died', 4_000],
    ['The Mona Lisa was painted', 520], ['Machu Picchu was built', 575], ['The Great Fire of London', 360], ['Shakespeare was born', 460]] },
  { name: 'How many people?', unit: 'people', more: 'more', less: 'fewer', first: ['How many people live in New Zealand?', 'New Zealand', 5_300_000], then: [
    ['Japan', 123_000_000], ['Iceland', 390_000], ['Australia', 27_000_000], ['Canada', 41_000_000], ['Fiji', 930_000], ['Norway', 5_600_000], ['Singapore', 6_000_000], ['Malta', 550_000], ['Luxembourg', 680_000], ['Samoa', 220_000]] },
  { name: 'How tall?', unit: 'metres', more: 'taller', less: 'shorter', first: ['How tall is Mount Everest, in metres?', 'Mount Everest', 8_849], then: [
    ['The Eiffel Tower', 330], ['Mount Fuji', 3_776], ['Mont Blanc', 4_806], ['The tallest building in the world', 828], ['Big Ben’s tower', 96], ['The Great Pyramid', 139], ['The Empire State Building', 443], ['Niagara Falls', 51], ['The Statue of Liberty, with its base', 93], ['The Leaning Tower of Pisa', 56]] },
];
