import { promises as fs } from "fs";
import path from "path";

const uploadsDir = path.join(process.cwd(), "public", "uploads");

export async function ensureUploadsDir() {
  await fs.mkdir(uploadsDir, { recursive: true });
  return uploadsDir;
}

export async function saveUpload(filename: string, data: Buffer) {
  const destination = path.join(uploadsDir, filename);
  await ensureUploadsDir();
  await fs.writeFile(destination, data);
  return destination;
}

export function getPublicUrl(filename: string) {
  return `/uploads/${filename}`;
}
