// utils/attendance.utils.js

const NIGHT_SHIFT_END_HOUR = 8; // 8 AM

function getAttendanceDate(captureTime) {
  const d = new Date(captureTime);
  const hour = d.getHours();

  // Night shift: after midnight but before 8 AM
  if (hour < NIGHT_SHIFT_END_HOUR) {
    d.setDate(d.getDate() - 1);
  }

  return d.toISOString().slice(0, 10); // YYYY-MM-DD
}

module.exports = { getAttendanceDate };
