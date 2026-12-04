import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import crypto from "crypto";

const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "video/mp4",
  "application/pdf",
]);

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

const uploadRequestSchema = z.object({
  filename: z.string().min(1).max(160),
  contentType: z.string().refine((t) => ALLOWED_MIME_TYPES.has(t), {
    message: "Unsupported file type",
  }),
  size: z.number().int().min(1).max(MAX_FILE_SIZE_BYTES),
});

function getS3Client() {
  return new S3Client({
    region: process.env.S3_REGION ?? "us-east-1",
    endpoint: process.env.S3_ENDPOINT,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
    },
  });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = uploadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid upload request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const ext = parsed.data.filename.split(".").pop() ?? "bin";
  const key = `uploads/${session.user.id}/${crypto.randomUUID()}.${ext}`;
  const bucket = process.env.S3_BUCKET ?? "blockedin-media";
  const publicBase =
    process.env.S3_PUBLIC_URL?.replace(/\/$/, "") ??
    `http://localhost:9000/${bucket}`;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: parsed.data.contentType,
    ContentLength: parsed.data.size,
  });

  const uploadUrl = await getSignedUrl(getS3Client(), command, { expiresIn: 300 });

  return NextResponse.json({
    key,
    uploadUrl,
    publicUrl: `${publicBase}/${key}`,
    maxSizeBytes: MAX_FILE_SIZE_BYTES,
  });
}
