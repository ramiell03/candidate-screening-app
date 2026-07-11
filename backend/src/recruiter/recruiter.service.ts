import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateRecruiterDto } from '../auth/dto/update-recruiter.dto';


@Injectable()
export class RecruiterService {


constructor(
private prisma:PrismaService
){}



async getProfile(userId:string){


return this.prisma.recruiterProfile.findUnique({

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
dto:UpdateRecruiterDto
){


return this.prisma.recruiterProfile.upsert({

where:{
userId
},


update:{
...dto
},


create:{
userId,
companyName:dto.companyName ?? "Company",
...dto
}

});


}

}