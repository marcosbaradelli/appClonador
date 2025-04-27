const fs = require("fs");

exports.readJson = (path) => JSON.parse(fs.readFileSync(path, "utf8"));
exports.writeJson = (path, data) =>
  fs.writeFileSync(path, JSON.stringify(data, null, 2));
exports.clearDirectory = (dir) => {
  if (fs.existsSync(dir)) {
    fs.readdirSync(dir).forEach((f) => fs.unlinkSync(`${dir}/${f}`));
  }
};
