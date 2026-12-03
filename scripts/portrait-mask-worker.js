import { applyPortraitMask } from "./portrait-mask.js";

self.onmessage = async ({ data }) => {
  let bitmap;
  try {
    const response = await fetch(data.src, { cache: "force-cache", credentials: "same-origin" });
    if (!response.ok) throw new Error("Portrait image request failed");
    bitmap = await createImageBitmap(await response.blob());
    const surface = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = surface.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Portrait canvas context unavailable");
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    bitmap = null;
    const pixels = context.getImageData(0, 0, surface.width, surface.height);
    context.putImageData(applyPortraitMask(pixels, surface.width, surface.height), 0, 0);
    const result = surface.transferToImageBitmap();
    self.postMessage({ bitmap: result }, [result]);
  } catch {
    bitmap?.close();
    self.postMessage({ error: true });
  }
};
