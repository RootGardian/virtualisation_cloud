const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const nodemailer = require('nodemailer');

async function benchmark() {
    const apiKey = process.env.BREVO_API_KEY;
    const smtpUser = process.env.BREVO_SMTP_USER;
    const sender = process.env.MAIL_FROM_ADDRESS || 'ahmedbangoura852@gmail.com';

    console.log('--- 1. Testing Brevo REST API v3 ---');
    const startApi = Date.now();
    try {
        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-key': apiKey
            },
            body: JSON.stringify({
                sender: { name: "ASEGUIM Mohammédia", email: sender },
                to: [{ email: sender, name: "Admin Test" }],
                subject: "Test Latence API Brevo",
                htmlContent: "<p>Test API</p>"
            })
        });
        const data = await res.json();
        const durationApi = Date.now() - startApi;
        console.log(`API Result: ${res.status} in ${durationApi}ms`, data);
    } catch (e) {
        console.error('API Error:', e);
    }

    console.log('--- 2. Testing SMTP Default (no pool) ---');
    const startSmtp = Date.now();
    try {
        const transporter = nodemailer.createTransport({
            host: 'smtp-relay.brevo.com',
            port: 587,
            secure: false,
            auth: { user: smtpUser, pass: apiKey }
        });
        const info = await transporter.sendMail({
            from: `"ASEGUIM" <${sender}>`,
            to: sender,
            subject: "Test Latence SMTP No Pool",
            html: "<p>Test SMTP</p>"
        });
        const durationSmtp = Date.now() - startSmtp;
        console.log(`SMTP No Pool Result in ${durationSmtp}ms:`, info.messageId);
    } catch (e) {
        console.error('SMTP Error:', e);
    }
}

benchmark();

