const nodemailer = require("nodemailer");

let transporter = null;

function getTransporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      secure: true,
      port: 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
}

const sendEmail = async (to, subject, html, fromName = "TaskSignOff") => {
  const mailer = getTransporter();
  if (!mailer || !to) {
    return false;
  }
  try {
    await mailer.sendMail({
      from: `"${fromName}" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    return true;
  } catch (err) {
    console.warn("Email send skipped/failed:", err.message);
    return false;
  }
};

module.exports = sendEmail;
