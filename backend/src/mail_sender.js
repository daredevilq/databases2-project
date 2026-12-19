require('dotenv').config();
const nodemailer = require('nodemailer');
const User = require('./models/user');

function escapeHtml(value) {
	return String(value ?? '')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function buildOfferEmailHtml(user, product) {
	const name = escapeHtml(`${user.firstname ?? ''} ${user.lastname ?? ''}`.trim());
	const title = escapeHtml(product.title);
	const description = escapeHtml(product.description);
	const price = escapeHtml(product.price);
	const discount = escapeHtml(`${product.discountPercentage} %`);
	const productImgHtml =
		product.images && product.images.length > 0
			? `<p><img src="${escapeHtml(product.images[0])}" alt="${title}" style="max-width:400px;height:auto;" /></p>`
			: '';

	return `<!DOCTYPE html>
<html>
<body style="font-family:Arial,sans-serif;color:#333;line-height:1.5;">
  <p>Hi ${name},</p>
  <p>We have a special offer for you on <strong>${title}</strong>!</p>
  <table style="border-collapse:collapse;width:100%;max-width:600px;margin:16px 0;">
    <thead>
      <tr style="background:#f4f4f4;text-align:left;">
        <th style="padding:8px;border:1px solid #ddd;">Item</th>
        <th style="padding:8px;border:1px solid #ddd;">Description</th>
        <th style="padding:8px;border:1px solid #ddd;">Price</th>
        <th style="padding:8px;border:1px solid #ddd;">Discount</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="padding:8px;border:1px solid #ddd;">${title}</td>
        <td style="padding:8px;border:1px solid #ddd;">${description}</td>
        <td style="padding:8px;border:1px solid #ddd;">${price}</td>
        <td style="padding:8px;border:1px solid #ddd;">${discount}</td>
      </tr>
    </tbody>
  </table>
  <p>Looking forward to doing more business with you.</p>
  ${productImgHtml}
</body>
</html>`;
}

async function mailSenderToAll(product) {
	try {
		const config = {
			service: 'gmail',
			auth: {
				user: process.env.EMAIL,
				pass: process.env.PASSWD
			}
		};

		const transporter = nodemailer.createTransport(config);
		const users = await User.find({});

		for (const user of users) {
			const mail = buildOfferEmailHtml(user, product);

			const message = {
				from: process.env.EMAIL,
				to: user.email,
				subject: 'SPECIAL OFFER',
				html: mail
			};

			const res = await transporter.sendMail(message);
			console.log(`Email sent to ${user.email}: ` + res.response);

			// Stop after first user to avoid sending bulk spam during testing
			break;
		}
	} catch (err) {
		console.log('Error performing email send: ', err.message);
	}
}

module.exports = mailSenderToAll;
