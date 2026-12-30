// Bright versions of the eight player colours for pigs in play: the coat, its dark ears, its pale snout and the shade.
const COATS = {
  '#ffffff': ['#ffffff', '#b9a9d6', '#ffe3ee', '#a99bd0'], '#ff9ebd': ['#ff86c0', '#f0247f', '#ffb3d7', '#d4127a'], '#7fd4ff': ['#4fc3ff', '#1277d8', '#b5e8ff', '#0a5fc4'], '#ffa65c': ['#ffa033', '#f0640a', '#ffd08a', '#d94a00'],
  '#cdb8ff': ['#b48cff', '#6b35d6', '#dccdff', '#5a22c4'], '#7be0b0': ['#4fdc95', '#0f9a58', '#b6f5d3', '#0b8049'], '#ff8b73': ['#ff6a52', '#c4182a', '#ffb8a6', '#b01024'], '#d9d2dc': ['#c4bccb', '#766c82', '#e9e4ec', '#6b6078'],
};
export const coat = (hex) => COATS[hex?.toLowerCase()] ?? COATS['#ff9ebd'];
