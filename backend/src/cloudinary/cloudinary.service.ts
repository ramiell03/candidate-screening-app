import { Injectable } from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class CloudinaryService {

  constructor() {

    cloudinary.config({

      cloud_name: process.env.CLOUDINARY_NAME,

      api_key: process.env.CLOUDINARY_KEY,

      api_secret: process.env.CLOUDINARY_SECRET,

    });

  }

  async upload(file: string) {

    return cloudinary.uploader.upload(file, {

      folder: 'ats/resumes',

      resource_type: 'raw',

    });

  }

}