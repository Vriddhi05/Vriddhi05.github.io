import { applyPortraitMask } from "./portrait-mask.js";

self.onmessage = async ({ data }) => {
  let bitmap;
  try {
    const response = await fetch(data.src, { cache: "force-cache", credentials: "same-origin" });
    if (!response.ok) throw new Error("Portrait image request failed");
    bitmap = await createImageBitmap(await response.blob());
    const outputWidth = Math.min(bitmap.width, 768);
    const outputHeight = Math.round(bitmap.height * outputWidth / bitmap.width);
    const maskWidth = Math.min(bitmap.width, 384);
    const maskHeight = Math.round(bitmap.height * maskWidth / bitmap.width);
    const maskSurface = new OffscreenCanvas(maskWidth, maskHeight);
    const maskContext = maskSurface.getContext("2d", { willReadFrequently: true });
    if (!maskContext) throw new Error("Portrait mask context unavailable");
    maskContext.drawImage(bitmap, 0, 0, maskWidth, maskHeight);
    const pixels = maskContext.getImageData(0, 0, maskWidth, maskHeight);
    maskContext.putImageData(applyPortraitMask(pixels, maskWidth, maskHeight), 0, 0);

    const surface = new OffscreenCanvas(outputWidth, outputHeight);
    const context = surface.getContext("2d");
    if (!context) throw new Error("Portrait output context unavailable");
    context.drawImage(bitmap, 0, 0, outputWidth, outputHeight);
    bitmap.close();
    bitmap = null;
    context.globalCompositeOperation = "destination-in";
    context.drawImage(maskSurface, 0, 0, outputWidth, outputHeight);
    const result = surface.transferToImageBitmap();
    self.postMessage({ bitmap: result }, [result]);
  } catch {
    bitmap?.close();
    self.postMessage({ error: true });
  }
};
