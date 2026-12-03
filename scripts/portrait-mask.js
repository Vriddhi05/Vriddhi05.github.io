function meanColor(data, width, height, x0, y0, size = 8) {
  const total = [0, 0, 0];
  let count = 0;
  for (let y = y0; y < Math.min(height, y0 + size); y += 1) {
    for (let x = x0; x < Math.min(width, x0 + size); x += 1) {
      const offset = (y * width + x) * 4;
      total[0] += data[offset];
      total[1] += data[offset + 1];
      total[2] += data[offset + 2];
      count += 1;
    }
  }
  return total.map(value => value / Math.max(1, count));
}

/** Remove the neutral studio backdrop by changing alpha only near its color; source pixels stay untouched. */
export function applyPortraitMask(frame, width, height) {
  const pixels = frame.data;
  const edge = 6;
  const lowerSampleY = Math.floor(height * 0.56);
  const corners = [
    meanColor(pixels, width, height, edge, edge),
    meanColor(pixels, width, height, width - edge - 8, edge),
    meanColor(pixels, width, height, edge, lowerSampleY),
    meanColor(pixels, width, height, width - edge - 8, lowerSampleY)
  ];
  const xDenominator = Math.max(1, width - 1);
  const yDenominator = Math.max(1, lowerSampleY - 1);
  const upper = new Float32Array(width * 3);
  const lower = new Float32Array(width * 3);
  for (let x = 0; x < width; x += 1) {
    const ratio = x / xDenominator;
    for (let channel = 0; channel < 3; channel += 1) {
      const offset = x * 3 + channel;
      upper[offset] = corners[0][channel] * (1 - ratio) + corners[1][channel] * ratio;
      lower[offset] = corners[2][channel] * (1 - ratio) + corners[3][channel] * ratio;
    }
  }

  for (let y = 0; y < height; y += 1) {
    const vertical = Math.min(1, y / yDenominator);
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;
      const colorOffset = x * 3;
      const red = upper[colorOffset] * (1 - vertical) + lower[colorOffset] * vertical;
      const green = upper[colorOffset + 1] * (1 - vertical) + lower[colorOffset + 1] * vertical;
      const blue = upper[colorOffset + 2] * (1 - vertical) + lower[colorOffset + 2] * vertical;
      const originalRed = pixels[offset];
      const originalGreen = pixels[offset + 1];
      const originalBlue = pixels[offset + 2];
      const redDelta = originalRed - red;
      const greenDelta = originalGreen - green;
      const blueDelta = originalBlue - blue;
      const distanceSquared = redDelta * redDelta + greenDelta * greenDelta + blueDelta * blueDelta;
      if (distanceSquared <= 256) {
        pixels[offset + 3] = 0;
        continue;
      }
      if (distanceSquared >= 2304) continue;
      const ratio = (distanceSquared - 256) / 2048;
      const alpha = ratio * ratio * (3 - 2 * ratio);
      if (alpha < 0.035) {
        pixels[offset + 3] = 0;
        continue;
      }
      if (alpha < 0.985) {
        const inverse = 1 - alpha;
        pixels[offset] = Math.max(0, Math.min(255, Math.round((originalRed - red * inverse) / alpha)));
        pixels[offset + 1] = Math.max(0, Math.min(255, Math.round((originalGreen - green * inverse) / alpha)));
        pixels[offset + 2] = Math.max(0, Math.min(255, Math.round((originalBlue - blue * inverse) / alpha)));
      }
      pixels[offset + 3] = Math.round(pixels[offset + 3] * alpha);
    }
  }
  return frame;
}
