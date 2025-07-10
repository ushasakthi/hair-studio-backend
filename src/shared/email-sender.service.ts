import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import {
  EmailStructure,
  MultiEmailStructure,
} from './interfaces/email.structure';
import { TransportOptions } from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter;

  constructor() {
    const transporterOptions: TransportOptions = {
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT),
      secure: false,
    };

    if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
      transporterOptions.auth = {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      };
    }

    this.transporter = nodemailer.createTransport(transporterOptions);
  }

  async sendEmail(bodyData: EmailStructure) {
    const mailOptions = {
      from: process.env.EMAIL_USER || 'test@localhost',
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
