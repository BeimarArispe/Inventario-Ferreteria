const MAX_DIMENSION = 1200;
const QUALITY = 0.82;

export async function compressImageFile(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) {
    return file;
  }

  const imageUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () =>
        reject(new Error("No se pudo leer la imagen seleccionada."));
      el.src = imageUrl;
    });

    const { naturalWidth: width, naturalHeight: height } = img;
    let targetWidth = width;
    let targetHeight = height;

    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      if (width >= height) {
        targetWidth = MAX_DIMENSION;
        targetHeight = Math.round((height * MAX_DIMENSION) / width);
      } else {
        targetHeight = MAX_DIMENSION;
        targetWidth = Math.round((width * MAX_DIMENSION) / height);
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(
        (b) => {
          if (b) {
            resolve(b);
          } else {
            canvas.toBlob((jpg) => resolve(jpg), "image/jpeg", QUALITY);
          }
        },
        "image/webp",
        QUALITY
      );
    });

    if (!blob) return file;

    const mime = blob.type === "image/webp" ? "image/webp" : "image/jpeg";
    const ext = mime === "image/webp" ? ".webp" : ".jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "") || "producto";

    return new File([blob], `${baseName}${ext}`, { type: mime });
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}
