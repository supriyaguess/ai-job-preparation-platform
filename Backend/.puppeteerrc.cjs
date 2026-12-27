const { join } = require("path");

module.exports = {
  cacheDirectory: join(__dirname, ".cache", "puppeteer"),
  // Only full Chrome is used, so skip this extra ~200 MB download.
  "chrome-headless-shell": { skipDownload: true },
};
