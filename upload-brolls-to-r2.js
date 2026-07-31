import fs from 'fs';
import path from 'path';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import dotenv from 'dotenv';

dotenv.config();

const s3Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

const videoDir = './public/videos';
const bucket = process.env.R2_BUCKET_NAME;
const baseUrl = process.env.R2_PUBLIC_URL;

const videos = fs.readdirSync(videoDir).filter(f => f.endsWith('.mov') || f.endsWith('.mp4'));

console.log(`🚀 Uploading ${videos.length} videos to R2...\n`);

for (const video of videos) {
  const filePath = path.join(videoDir, video);
  const fileContent = fs.readFileSync(filePath);
  const key = `background_videos/${video}`;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: fileContent,
    ContentType: 'video/quicktime',
  });

  try {
    await s3Client.send(command);
    const publicUrl = `${baseUrl.endsWith('/') ? baseUrl : baseUrl + '/'}${key}`;
    console.log(`✅ ${video} → ${publicUrl}`);
  } catch (error) {
    console.error(`❌ Failed to upload ${video}:`, error.message);
  }
}

console.log('\n🎉 Upload complete!');
