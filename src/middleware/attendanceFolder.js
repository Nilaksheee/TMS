
function setAttendanceFolder(req, res, next) {
  req.uploadFolder = "uploads/attendance";
  next();
}

module.exports = setAttendanceFolder;
