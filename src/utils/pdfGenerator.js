const PDFDocument = require("pdfkit");

exports.generateAttendancePDF = ({
  role,
  month,
  year,
  data,
}) => {
  return new Promise((resolve) => {
    const doc = new PDFDocument({
      margin: 30,
      size: "A4",
    });

    const buffers = [];
    doc.on("data", buffers.push.bind(buffers));
    doc.on("end", () =>
      resolve(Buffer.concat(buffers))
    );

    /* ========= TITLE ========= */

    doc
      .fontSize(18)
      .text(
        `Attendance Report - ${month}/${year}`,
        { align: "center" }
      );
    doc.moveDown(1.5);

    let currentPlaza = null;

    data.forEach((row) => {
      /* ===== PLAZA HEADER (ADMIN ONLY) ===== */
      if (role === "admin") {
        if (currentPlaza !== row.plaza_id) {
          currentPlaza = row.plaza_id;

          doc
            .moveDown()
            .fontSize(14)
            .fillColor("#000")
            .text(
              `Plaza: ${row.plaza_name}`,
              { underline: true }
            );
          doc.moveDown(0.5);
        }
      }

      /* ===== ROW ===== */
      doc
        .fontSize(10)
        .fillColor("#333")
        .text(
          `${row.user_name} (${row.user_role}) | ${row.attendance_date} | In: ${
            row.checkin_time || "--"
          } | Out: ${row.checkout_time || "--"}`
        );
    });

    doc.end();
  });
};
