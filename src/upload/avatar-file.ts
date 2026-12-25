import { BadRequestException } from '@nestjs/common';

export const avatarUploadOptions = { limits: { fileSize: 2 * 1024 * 1024, files: 1 } };

export type AvatarFile = { bytes: Buffer; mime: string };

export function readAvatar(file?: Express.Multer.File): AvatarFile | undefined {
  if (!file) {
    return undefined;
  }

  const bytes = file.buffer;
  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (bytes.subarray(0, png.length).equals(png)) {
    return { bytes, mime: 'image/png' };
  }

  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) {
    return { bytes, mime: 'image/jpeg' };
  }

  const gifHeader = bytes.subarray(0, 6).toString('ascii');
  if (gifHeader === 'GIF87a' || gifHeader === 'GIF89a') {
    return { bytes, mime: 'image/gif' };
  }

  throw new BadRequestException('Выберите изображение PNG, JPEG или GIF');
}
