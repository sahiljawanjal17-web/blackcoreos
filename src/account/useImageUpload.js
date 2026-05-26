export function readImageFile(file, maxSizeMb = 4) {
  return new Promise((resolve, reject) => {
    if (!file?.type?.startsWith("image/")) {
      reject(new Error("Please select an image file"));
      return;
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      reject(new Error(`Image must be under ${maxSizeMb}MB`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.readAsDataURL(file);
  });
}
