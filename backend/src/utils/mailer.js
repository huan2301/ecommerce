import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS, // App Password của Gmail
  },
});

export const sendResetEmail = async ({ to, name, resetUrl }) => {
  await transporter.sendMail({
    from: `"MOJI Fashion" <${process.env.MAIL_USER}>`,
    to,
    subject: "Đặt lại mật khẩu MOJI",
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="UTF-8"></head>
      <body style="margin:0;padding:0;background:#f9fafb;font-family:system-ui,sans-serif;">
        <div style="max-width:480px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
          <!-- Header -->
          <div style="background:black;padding:28px 32px;text-align:center;">
            <h1 style="color:white;margin:0;font-size:24px;font-weight:900;letter-spacing:-0.5px;">
              MOJI<span style="color:#f43f5e;">.</span>
            </h1>
          </div>
          <!-- Body -->
          <div style="padding:36px 32px;">
            <h2 style="margin:0 0 8px;font-size:20px;color:#111;">Xin chào ${name} 👋</h2>
            <p style="color:#6b7280;line-height:1.6;margin:0 0 28px;">
              Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.
              Nhấn vào nút bên dưới để đặt lại mật khẩu mới.
            </p>
            <a href="${resetUrl}"
               style="display:block;background:black;color:white;text-decoration:none;text-align:center;padding:14px 32px;border-radius:100px;font-weight:700;font-size:15px;">
              Đặt lại mật khẩu
            </a>
            <p style="color:#9ca3af;font-size:13px;margin:24px 0 0;line-height:1.5;">
              Link có hiệu lực trong <strong>30 phút</strong>. Nếu bạn không yêu cầu, hãy bỏ qua email này.
            </p>
          </div>
          <!-- Footer -->
          <div style="background:#f9fafb;padding:20px 32px;border-top:1px solid #f3f4f6;">
            <p style="color:#d1d5db;font-size:12px;margin:0;text-align:center;">
              © 2025 MOJI Fashion · <a href="mailto:support@moji.vn" style="color:#9ca3af;">support@moji.vn</a>
            </p>
          </div>
        </div>
      </body>
      </html>
    `,
  });
};

export const sendOtpEmail = async ({ to, name, otp }) => {
  await transporter.sendMail({
    from: `"MOJI Fashion" <${process.env.MAIL_USER}>`,
    to,
    subject: "Mã OTP đặt lại mật khẩu MOJI",
    html: `
      <!DOCTYPE html>
      <html>
      <body style="margin:0;padding:0;background:#f9fafb;font-family:system-ui,sans-serif;">
        <div style="max-width:480px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
          <div style="background:black;padding:28px 32px;text-align:center;">
            <h1 style="color:white;margin:0;font-size:24px;font-weight:900;">MOJI<span style="color:#f43f5e;">.</span></h1>
          </div>
          <div style="padding:36px 32px;text-align:center;">
            <h2 style="margin:0 0 8px;font-size:20px;color:#111;">Xin chào ${name} 👋</h2>
            <p style="color:#6b7280;margin:0 0 28px;">Mã OTP đặt lại mật khẩu của bạn là:</p>
            <div style="background:#f3f4f6;border-radius:12px;padding:24px;display:inline-block;margin:0 auto 28px;">
              <span style="font-size:40px;font-weight:900;letter-spacing:12px;color:#111;font-family:monospace;">
                ${otp}
              </span>
            </div>
            <p style="color:#9ca3af;font-size:13px;margin:0;">
              Mã có hiệu lực trong <strong>10 phút</strong>. Không chia sẻ mã này với ai.
            </p>
          </div>
        </div>
      </body>
      </html>
    `,
  });
};