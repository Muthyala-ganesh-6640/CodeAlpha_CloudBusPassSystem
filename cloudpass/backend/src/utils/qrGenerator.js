const QRCode = require('qrcode');
const logger = require('./logger');

const generateQRCode = async (data) => {
  try {
    const qrDataURL = await QRCode.toDataURL(typeof data === 'string' ? data : JSON.stringify(data), {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#1e3a5f',
        light: '#ffffff',
      },
      width: 256,
    });
    return qrDataURL;
  } catch (error) {
    logger.error(`QR Code generation failed: ${error.message}`);
    return null;
  }
};

module.exports = { generateQRCode };
