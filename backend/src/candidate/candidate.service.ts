import {
 Injectable,
 NotFoundException
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from '../auth/dto/update-profile.dto';
import { AIService } from 'src/ai/ai.service';


@Injectable()
export class CandidateService {

constructor(

 private prisma:PrismaService,
 private aiService:AIService

){}

async getProfile(
 userId:string
){
return this.prisma.candidateProfile.findUnique({
where:{
 userId
},
include:{
 user:{
  select:{
   name:true,
   email:true,
   phone:true
  }
 }
}
});

}
async updateProfile(
userId:string,
dto:UpdateProfileDto

){
return this.prisma.candidateProfile.upsert({
where:{
 userId
},

update:{
 ...dto,
 profileCompleted:true
},

create:{
 userId,
 ...dto,
 profileCompleted:true
}
});
}

async checkResume(
resumePath:string,
jobDescription:string,
yearsExperience:number,
education:string,
jobTitle:string,
jobId?:string
){
return this.aiService.rankResume(
resumePath,
jobDescription,
yearsExperience,
education,
jobTitle,
jobId
);

}
async processAndSaveResume(

  userId: string,
  jobId: string,
  resumePath: string,
  jobDescription: string,
  yearsExperience: number,
  education: string,
  jobTitle: string,

) {

  // ===============================
  // 1. Get Candidate
  // ===============================

  const candidate =
    await this.prisma.candidateProfile.findUnique({
      where: {
        userId,
      },
    });

  if (!candidate) {
    throw new NotFoundException(
      'Candidate profile not found. Complete your profile first.',
    );
  }

  // ===============================
  // 2. Check existing application
  // ===============================

  const existingApplication =
    await this.prisma.jobApplication.findUnique({
      where: {
        candidateId_jobId: {
          candidateId: candidate.id,
          jobId,
        },
      },
      include: {
        resume: true,
      },
    });

  if (existingApplication) {

    return {

      message:
        'You already applied for this job.',

      application: existingApplication,

    };

  }

  // ===============================
  // 3. Save Resume
  // ===============================

  const resume =
    await this.prisma.resume.create({

      data: {

        candidateId: candidate.id,

        originalName:
          resumePath.split('/').pop() ??
          'resume.pdf',

        fileUrl: resumePath,

      },

    });

  // ===============================
  // 4. AI Ranking
  // ===============================

  const aiResult =
    await this.aiService.rankResume(

      resumePath,

      jobDescription,

      yearsExperience,

      education,

      jobTitle,

      jobId,

    );

  // ===============================
  // 5. Create Application
  // ===============================

  const application =
    await this.prisma.jobApplication.create({

      data:{
    candidateId:candidate.id,
    jobId,
    resumeId:resume.id,

    rankingScore:aiResult.ranking_score,
    similarityScore:aiResult.similarity,

    candidateCategory:aiResult.candidate_category,
    recommendation:aiResult.recommendation,

    matchedSkills:
        aiResult.matched_skills?.join(", "),

    missingSkills:
        aiResult.missing_skills?.join(", "),

    experienceGap:
        aiResult.experience_gap,

    status:"PENDING"
},

    });

  return {

    message:
      'Application submitted successfully',

    resume,

    application,

  };

}
}