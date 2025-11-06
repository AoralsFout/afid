const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

const sendVerificationEmail = async (email, token) => {
  const verificationUrl = `http://localhost:3002/api/auth/verify-email?token=${token}`;
  
  const mailOptions = {
    from: `"AFID账号验证" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: '请验证您的邮箱',
    html: `
      <h2>欢迎注册 AFID 账号</h2>
      <p>请点击以下链接验证您的邮箱：</p>
      <a href="${verificationUrl}">${verificationUrl}</a>
      <p>链接将在24小时后失效</p>
      <p>如果您没有注册 AFID 账号，请忽略此邮件</p>
    `
  };

  await transporter.sendMail(mailOptions);
};

const sendPasswordResetEmail = async (email, token) => {
  const resetUrl = `http://localhost:3002/api/auth/validate-reset-token?token=${token}`;
  
  const mailOptions = {
    from: `"AFID密码重置" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: '密码重置请求',
    html: `
      <h2>AFID 密码重置</h2>
      <p>您请求重置密码，请点击以下链接：</p>
      <a href="${resetUrl}">${resetUrl}</a>
      <p>链接将在1小时后失效</p>
      <p>如果您没有请求重置密码，请忽略此邮件</p>
    `
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendVerificationEmail, sendPasswordResetEmail };