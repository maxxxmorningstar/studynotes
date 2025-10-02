import {NextRequest, NextResponse} from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: NextRequest) {
  const {message} = await req.json();

  if (!message || typeof message !== 'string' || message.trim() === '') {
    return NextResponse.json({success: false, error: 'Message is required'}, {status: 400});
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // true for 465, false for other ports
    auth: {
      user: process.env.GMAIL_USER, // Your Gmail address from .env.local
      pass: process.env.GMAIL_PASS, // Your App Password from .env.local
    },
  });

  try {
    await transporter.sendMail({
      from: `STUDYNote <${process.env.GMAIL_USER}>`,
      to: 'thysidd@gmail.com',
      subject: 'New Secret Message from STUDYNote',
      text: message,
      html: `<p>${message}</p>`,
    });

    console.log('Message sent successfully.');
    return NextResponse.json({success: true, message: 'Message delivered to inbox'});
  } catch (error) {
    console.error('Failed to send message:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({success: false, error: errorMessage}, {status: 500});
  }
}
