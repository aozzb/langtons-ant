# Langton's Ant

A browser simulation of [Langton's ant](https://en.wikipedia.org/wiki/Langton%27s_ant), built with plain HTML, CSS and JavaScript on a canvas.

![Langton's ant after about 11,500 steps, with the diagonal highway forming](screenshot.png)

## The rules

An ant moves around a grid of cells. Each step:

- **On an off cell:** turn right, switch the cell on, move forward.
- **On an on cell:** turn left, switch the cell off, move forward.

For the first ~10,000 steps the pattern looks random. After that the ant starts building a repeating diagonal "highway".

## Running it

No build step. Open `index.html` in a browser.

## Controls

| Control | What it does |
| --- | --- |
| **Start** | Runs the simulation |
| **Pause** | Stops it |
| **Step** | Advances exactly one step |
| **Reset** | Clears the grid and puts the ant back in the centre |
| **Speed** | 1–500 steps per second |

The simulation stops on its own when the ant walks off the edge of the grid.

## Files

- `index.html`: page layout and controls
- `style.css`: black and pink theme; colours are defined under `:root`
- `script.js`: grid, ant logic, rendering and the animation loop

## Tweaking

Grid size and cell size are constants at the top of `script.js`:

```js
const ROWS = 200;
const COLS = 200;
const CELL_SIZE = 8;
```

The canvas colours (background, grid lines, lit cells, ant) are set in `script.js`. Search for `fillStyle` and `strokeStyle` to find them.
