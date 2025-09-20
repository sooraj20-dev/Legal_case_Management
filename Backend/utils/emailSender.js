import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail", // or "outlook", "smtp"
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendEmail = async ({ to, subject, text, html }) => {
  try {
    await transporter.sendMail({
      from: `"Case Manager" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });
    console.log(`✅ Email sent to ${to}`);
  } catch (err) {
    console.error(`❌ Error sending email to ${to}:`, err);
  }
};
