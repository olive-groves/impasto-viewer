// Breakpoints reduced in number improve performance.
// To parameterize, consider full LUTs with a means to reduce to n=8, n=5, etc.
// If n larger than LUT.length, floor to the length
const COLORMAPS: Record<string, string[]> = {  // Lowercase key, colors from low to high
	viridis: [  // https://hauselin.github.io/colorpalettejs/
		"#440154","#46327e","#365c8d","#277f8e","#1fa187","#4ac16d","#a0da39","#fde725"
	],
	viridis16: [  // https://hauselin.github.io/colorpalettejs/
		"#440154","#481a6c","#472f7d","#414487","#39568c","#31688e","#2a788e","#23888e","#1f988b","#22a884","#35b779","#54c568","#7ad151","#a5db36","#d2e21b","#fde725"
	],
	inferno: [  // https://hauselin.github.io/colorpalettejs/
		"#000004","#280b53","#65156e","#9f2a63","#d44842","#f57d15","#fac228","#fcffa4"
	],
	cividis: [  // https://hauselin.github.io/colorpalettejs/
		"#002051","#173a6d","#48546d","#706e71","#8e8978","#b1a775","#ddc75f","#fdea45"
	],
	magma: [  // https://hauselin.github.io/colorpalettejs/
		"#000004","#221150","#5f187f","#982d80","#d3436e","#f8765c","#febb81","#fcfdbf"
	],
	gray: [
		"#000000", "#ffffff"
	],
	dimgray: [  // CET_L2 https://colorcet.com/gallery.html Peter Kovesi. Good Colour Maps: How to Design Them. arXiv:1509.03700 [cs.GR] 2015
		"#1c1c1c", "#f1f1f1"
  ],
  green: [
    "#000000", "#00FF00",
  ],
  viridis2: [
    "#440154", "#fde725",
  ],
  turbo: [  // https://github.com/cleterrier/ChrisLUTs, simplified to n=8
    "#30123b", "#4776ee", "#1bd0d5", "#61fc6c", "#d2e935", "#fe9b2d", "#da3907", "#7a0403"
  ],
};

export default COLORMAPS
