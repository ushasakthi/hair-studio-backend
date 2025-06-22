import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import {
  EmailStructure,
  MultiEmailStructure,
} from './interfaces/email.structure';

@Injectable()
export class EmailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  async sendEmail(bodyData: EmailStructure) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: bodyData.receiver,
      subject: bodyData.heading,
      html: bodyData.template,
    };

    try {
      return await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error occurred:', error);
      return false;
    }
  }

  async sendEmailMultiple(bodyData: MultiEmailStructure) {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: bodyData.receiver.join(', '),
      subject: bodyData.heading,
      html: bodyData.template,
    };

    try {
      return await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Error occurred:', error);
      return false;
    }
  }
}
