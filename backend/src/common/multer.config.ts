import { diskStorage } from 'multer';
import { extname } from 'path';

export const resumeStorage = diskStorage({
  destination: './uploads',

  filename: (req, file, cb) => {
    const uniqueName =
      `${Date.now()}${extname(file.originalname)}`;

    cb(null, uniqueName);
  },
});