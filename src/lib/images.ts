import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { dataDir } from "./db.ts";

export const MAX_UPLOAD = 8 * 1024 * 1024;
export const UPLOAD_NAME = /^[0-9a-f-]{36}\.webp$/;
export const uploadPath = (name: string) => path.join(dataDir(), "uploads", name);

export class ImageError extends Error {}

/** Kiểm tra nội dung thật của file, thu nhỏ và lưu thành WebP. Trả về tên file. */
export async function storeImage(file: File, maxSize = 1400): Promise<string> {
  if (file.size > MAX_UPLOAD) throw new ImageError("Ảnh lớn hơn 8 MB. Vui lòng chọn ảnh nhỏ hơn.");
  const input = Buffer.from(await file.arrayBuffer());
  const name = `${randomUUID()}.webp`;
  try {
    const { format } = await sharp(input).metadata();
    if (!["jpeg", "png", "webp"].includes(format ?? "")) throw new Error("format");
    await sharp(input, { limitInputPixels: 60_000_000 }).rotate()
      .resize(maxSize, maxSize, { fit: "inside", withoutEnlargement: true }).webp({ quality: 82 })
      .toFile(uploadPath(name));
  } catch {
    throw new ImageError("Không đọc được ảnh. Hãy dùng file JPG, PNG hoặc WebP.");
  }
  return name;
}

export async function removeImage(name: string) {
  if (UPLOAD_NAME.test(name)) await unlink(uploadPath(name)).catch(() => {});
}
