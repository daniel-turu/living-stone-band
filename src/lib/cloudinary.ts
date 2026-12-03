import "server-only";
import { v2 as cloudinary } from "cloudinary";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function getCloudinaryConfig() {
  const cloudName = process.env.NEXT_CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.NEXT_CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.NEXT_CLOUDINARY_API_SECRET?.trim();

  return { cloudName, apiKey, apiSecret };
}

export function isCloudinaryConfigured(): boolean {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  return Boolean(cloudName && apiKey && apiSecret);
}

export function isTrustedAvatarUrl(url: string): boolean {
  const { cloudName } = getCloudinaryConfig();
  if (!cloudName) return false;
  return url.startsWith(`https://res.cloudinary.com/${cloudName}/`);
}

export async function uploadAvatarFile(
  file: File
): Promise<{ url: string; publicId: string }> {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary environment variables are not configured.");
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Please upload a valid JPEG, PNG, WebP, or GIF image.");
  }

  if (file.size <= 0 || file.size > MAX_AVATAR_BYTES) {
    throw new Error("Image must be smaller than 5 MB.");
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "living-stone/avatars",
        resource_type: "image",
        transformation: [
          { width: 400, height: 400, crop: "fill", gravity: "face" },
          { quality: "auto", fetch_format: "auto" },
        ],
      },
      (error, result) => {
        if (error || !result?.secure_url || !result?.public_id) {
          reject(new Error(error?.message || "Cloudinary upload failed."));
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function deleteAvatarByPublicId(publicId?: string): Promise<void> {
  if (!publicId || !isCloudinaryConfigured()) return;

  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch {
    // Non-fatal cleanup error
  }
}
