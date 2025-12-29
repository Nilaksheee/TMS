const fs = require("fs");

module.exports = function (folder) {
  return (req, res, next) => {
    req.uploadFolder = folder;

    // Ensure directory exists
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }

    next();
  };
};
