const nodemailer = require("nodemailer");

// the same mail account we put in .env sends every message
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_APP_PASSWORD,
  },
});

// one template for the OTP and one for the reset link
const sendEmail = async ({ to, subject, name, code, link }) => {
  const body = code
    ? `<p>Hello ${name},</p><p>Your confirmation code is:</p><h2>${code}</h2><p>It works for 10 minutes only.</p>`
    : `<p>Hello ${name},</p><p>We received a request to change your password.</p><p><a href="${link}">Click here to choose a new password</a></p><p>If this was not you, ignore this message.</p>`;

  await transporter.sendMail({
    from: `"Shop API" <${process.env.MAIL_USER}>`,
    to,
    subject,
    html: body,
  });
};

module.exports = sendEmail;
