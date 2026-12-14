/** The mascot's drawing grid: 160 wide, paws on y = 166; perched (tail hanging) she is 214 tall. */
export const CAT_GRID = { width: 160, ground: 166, height: 172, perchedHeight: 214 };

/** How far below her line a perched cat reaches, in px, for a cat `width` wide: use it as a negative `bottom`. */
export const catDrop = (width) => ((CAT_GRID.perchedHeight - CAT_GRID.ground) * width) / CAT_GRID.width;
