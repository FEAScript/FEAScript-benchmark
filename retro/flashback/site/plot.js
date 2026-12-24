/**
 * ════════════════════════════════════════════════════════════════
 *  FEAScript Benchmark
 *  Finite Element Simulation in JavaScript
 *  https://github.com/FEAScript/FEAScript-benchmark
 *  MIT License © 2026–2027 FEAScript
 * ════════════════════════════════════════════════════════════════
 */

/* Draws the temperatures as coloured boxes, because Internet Explorer 6 has no canvas */
var BANDS = ["#00007f", "#0000d4", "#0030ff", "#0080ff", "#00d0ff", "#30ffc8", "#78ff80", "#c0ff38",
  "#fff000", "#ffa800", "#ff6000", "#e81800", "#a00000"];

function quadratic(t) {
  return [2 * t * t - 3 * t + 1, 4 * t - 4 * t * t, 2 * t * t - t];
}

/* The temperature at a point, with the quadratic basis functions of its element. Nodes are numbered along y first */
function temperatureAt(values, nx, ny, x, y) {
  var ex = Math.min(nx - 1, Math.floor(x / 4 * nx)), ey = Math.min(ny - 1, Math.floor(y / 2 * ny));
  var px = quadratic(x / 4 * nx - ex), py = quadratic(y / 2 * ny - ey), total = 0, i, j;
  for (i = 0; i < 3; i++)
    for (j = 0; j < 3; j++) total += px[i] * py[j] * values[(2 * ex + i) * (2 * ny + 1) + 2 * ey + j];
  return total;
}

function box(left, top, width, height, color) {
  return '<div style="position:absolute;overflow:hidden;font-size:1px;left:' + left + "px;top:" + top + "px;width:" +
    width + "px;height:" + height + "px;background:" + color + '"></div>';
}

/* 480 x 240 pixels, in boxes of 4 pixels; neighbours of one colour share a box */
function plotHtml(values, nx, ny) {
  var min = values[0], max = values[0], html = [], size = 4, i, row, column, start, band, previous;
  for (i = 1; i < values.length; i++) {
    min = Math.min(min, values[i]);
    max = Math.max(max, values[i]);
  }
  for (row = 0; row < 60; row++) {
    start = 0;
    previous = -1;
    for (column = 0; column <= 120; column++) {
      band = -1;
      if (column < 120) {
        band = temperatureAt(values, nx, ny, (column + 0.5) / 30, 2 - (row + 0.5) / 30);
        band = Math.max(0, Math.min(BANDS.length - 1, Math.floor((band - min) / (max - min) * BANDS.length)));
      }
      if (band !== previous) {
        if (previous >= 0) html.push(box(start * size, row * size, (column - start) * size, size, BANDS[previous]));
        start = column;
        previous = band;
      }
    }
  }
  return { html: html.join(""), min: min, max: max };
}
