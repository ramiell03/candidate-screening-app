import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import FormData from 'form-data';
import * as fs from 'fs';


@Injectable()
export class AIService {

constructor(
    private http: HttpService,
    private config: ConfigService
){}


async rankResume(
  resumePath: string,
  jobDescription: string,
  yearsOfExperience: number,
  education: string,
  jobTitle: string,
  jobId?: string // <--- Add '?' to make it optional
) {
  const form = new FormData();
  form.append('file', fs.createReadStream(resumePath));

form.append('jobId', jobId);
form.append('jobDescription', jobDescription);
form.append('yearsOfExperience', yearsOfExperience.toString());
form.append('education', education);
form.append('jobTitle', jobTitle);
  
  if (jobId) {
    form.append('jobId', jobId);
  }

  const response = await firstValueFrom(
    this.http.post(`${this.config.get('AI_SERVICE_URL')}/predict`, form, {
      headers: form.getHeaders(),
    })
  );
  return response.data;
}
}