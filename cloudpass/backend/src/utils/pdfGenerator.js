const PDFDocument = require('pdfkit');

const generateTicketPDF = async (ticket) => {
  const doc = new PDFDocument({ size: 'A4', margin: 40 });

  const booking = ticket.booking;
  const bus = ticket.bus;
  const user = ticket.user;

  // Background
  doc.rect(0, 0, 595, 842).fill('#0f172a');

  // Header gradient bar
  doc.rect(0, 0, 595, 120).fill('#1e3a5f');

  // Logo / Title
  doc.fillColor('#60a5fa').fontSize(28).font('Helvetica-Bold').text('CloudPass', 40, 30);
  doc.fillColor('#94a3b8').fontSize(12).font('Helvetica').text('Smart Bus Ticket System', 40, 65);
  doc.fillColor('#60a5fa').fontSize(10).text('cloudpass.io', 40, 85);

  // Ticket type badge
  const badgeText = ticket.isPass ? `${ticket.passType?.toUpperCase()} PASS` : 'E-TICKET';
  doc.rect(430, 25, 125, 35).fill('#3b82f6').stroke();
  doc.fillColor('#ffffff').fontSize(14).font('Helvetica-Bold').text(badgeText, 435, 35);

  // Ticket ID
  doc.fillColor('#f8fafc').fontSize(11).font('Helvetica').text(`Ticket ID: ${ticket.ticketId}`, 430, 70);

  // Main card
  doc.rect(30, 135, 535, 280).fill('#1e293b').stroke('#334155');

  // Route section
  doc.fillColor('#94a3b8').fontSize(10).font('Helvetica').text('FROM', 60, 155);
  doc.fillColor('#f1f5f9').fontSize(22).font('Helvetica-Bold').text(booking?.source || 'N/A', 60, 170);

  doc.fillColor('#60a5fa').fontSize(20).text('→', 270, 170);

  doc.fillColor('#94a3b8').fontSize(10).font('Helvetica').text('TO', 320, 155);
  doc.fillColor('#f1f5f9').fontSize(22).font('Helvetica-Bold').text(booking?.destination || 'N/A', 320, 170);

  // Divider
  doc.moveTo(60, 210).lineTo(510, 210).stroke('#334155');

  // Details grid
  const details = [
    { label: 'Bus Name', value: bus?.busName || 'N/A' },
    { label: 'Bus Number', value: bus?.busNumber || 'N/A' },
    { label: 'Bus Type', value: bus?.busType || 'N/A' },
    { label: 'Journey Date', value: booking?.journeyDate ? new Date(booking.journeyDate).toLocaleDateString('en-IN') : 'N/A' },
    { label: 'Departure', value: booking?.departureTime || 'N/A' },
    { label: 'Arrival', value: booking?.arrivalTime || 'N/A' },
  ];

  let col = 0;
  let row = 0;
  details.forEach((d, i) => {
    col = i % 3;
    row = Math.floor(i / 3);
    const x = 60 + col * 160;
    const y = 225 + row * 55;
    doc.fillColor('#64748b').fontSize(9).font('Helvetica').text(d.label, x, y);
    doc.fillColor('#e2e8f0').fontSize(12).font('Helvetica-Bold').text(d.value, x, y + 14);
  });

  // Passenger section
  doc.rect(30, 430, 535, 120).fill('#1e293b').stroke('#334155');
  doc.fillColor('#60a5fa').fontSize(13).font('Helvetica-Bold').text('PASSENGER DETAILS', 50, 445);

  if (booking?.passengers?.length > 0) {
    booking.passengers.forEach((p, i) => {
      const y = 465 + i * 22;
      doc.fillColor('#94a3b8').fontSize(10).font('Helvetica')
        .text(`${i + 1}. ${p.name}`, 50, y)
        .text(`Age: ${p.age}`, 200, y)
        .text(`Gender: ${p.gender}`, 290, y)
        .text(`Seat: ${p.seatNumber}`, 390, y);
    });
  }

  // Validity section
  doc.rect(30, 565, 535, 80).fill('#1e293b').stroke('#334155');
  doc.fillColor('#60a5fa').fontSize(13).font('Helvetica-Bold').text('VALIDITY', 50, 580);
  doc.fillColor('#94a3b8').fontSize(10).font('Helvetica')
    .text(`Valid From: ${new Date(ticket.validFrom).toLocaleString('en-IN')}`, 50, 600)
    .text(`Valid Until: ${new Date(ticket.validUntil).toLocaleString('en-IN')}`, 50, 615);

  const statusColor = ticket.status === 'active' ? '#22c55e' : ticket.status === 'expired' ? '#ef4444' : '#f59e0b';
  doc.fillColor(statusColor).fontSize(12).font('Helvetica-Bold').text(`Status: ${ticket.status.toUpperCase()}`, 380, 600);

  // QR Code
  if (ticket.qrCode) {
    try {
      const qrBuffer = Buffer.from(ticket.qrCode.split(',')[1], 'base64');
      doc.rect(430, 660, 110, 110).fill('#ffffff');
      doc.image(qrBuffer, 435, 665, { width: 100, height: 100 });
    } catch (e) {
      // QR render failed silently
    }
  }

  // Passenger info
  doc.fillColor('#94a3b8').fontSize(10).font('Helvetica')
    .text(`Passenger: ${user?.name || 'N/A'}`, 50, 670)
    .text(`Email: ${user?.email || 'N/A'}`, 50, 688)
    .text(`Phone: ${user?.phone || 'N/A'}`, 50, 706)
    .text(`Booking ID: ${booking?.bookingId || 'N/A'}`, 50, 724);

  // Footer
  doc.rect(0, 790, 595, 52).fill('#1e3a5f');
  doc.fillColor('#94a3b8').fontSize(9).font('Helvetica')
    .text('This is a digitally generated ticket. Please carry a valid ID proof.', 40, 800)
    .text('CloudPass © 2024 | cloudpass.io | support@cloudpass.io', 40, 815);

  return doc;
};

module.exports = { generateTicketPDF };
