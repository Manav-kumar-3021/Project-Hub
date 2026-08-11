import nodemailer from 'nodemailer';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

let transporter = null;

export const initEmail = () => {
  try {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465, // true for 465, false for other ports
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });

    // Verify SMTP connection
    transporter.verify((error) => {
      if (error) {
        logger.error(`SMTP Verification Failed: ${error.message}`);
      } else {
        logger.info('SMTP Server is ready to deliver messages.');
      }
    });

    return transporter;
  } catch (error) {
    logger.error(`Nodemailer transport initialization error: ${error.message}`);
    return null;
  }
};

export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    if (!transporter) {
      logger.warn('Email service requested but transporter is uninitialized. Initializing now...');
      initEmail();
    }

    const info = await transporter.sendMail({
      from: `"ProjectHub" <no-reply@projecthub.dev>`,
      to,
      subject,
      text,
      html,
    });

    logger.info(`Email sent successfully: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error(`Error sending email to ${to}: ${error.message}`);
    throw new Error('Email service failed to deliver message');
  }
};
