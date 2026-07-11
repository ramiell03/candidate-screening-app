import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter = nodemailer.createTransport({
    // Providing explicit fallback strings or fallback values satisfies the compiler
    host: process.env.SMTP_HOST || 'localhost',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    auth: {
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
    },
  });

  async send2FACode(email: string, code: string) {
    await this.transporter.sendMail({
      from: '"ATS Platform" <security@ats-platform.com>',
      to: email,
      subject: 'Your 2FA Verification Code',
      text: `Your security code is: ${code}. It expires in 5 minutes.`,
    });
  }
}