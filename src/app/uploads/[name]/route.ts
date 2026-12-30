import { readFile } from "node:fs/promises";
import { UPLOAD_NAME, uploadPath } from "@/lib/images";

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const file = UPLOAD_NAME.test(name) ? await readFile(uploadPath(name)).catch(() => null) : null;
  if (!file) return new Response("Không tìm thấy ảnh", { status: 404 });
  return new Response(new Uint8Array(file), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } });
}
