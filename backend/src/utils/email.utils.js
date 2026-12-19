import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendPasswordResetEmail = async (email, resetToken) => {
  const resetLink =
    `${process.env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(resetToken)}`;

  await transporter.sendMail({
    from: `"StackAtlas" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "Reset your StackAtlas password",

    html: `
      <h2>Password Reset Request</h2>

      <p>We received a request to reset your StackAtlas password.</p>

      <p>Click the button below to create a new password:</p>

      <a href="${resetLink}"
         style="
           display:inline-block;
           padding:12px 20px;
           background:#4f46e5;
           color:white;
           text-decoration:none;
           border-radius:6px;
         ">
        Reset Password
      </a>

      <p>This link expires in 15 minutes.</p>

      <p>If you did not request this, you can ignore this email.</p>
    `,
  });
};