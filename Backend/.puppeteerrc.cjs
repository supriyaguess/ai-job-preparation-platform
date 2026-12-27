const { join } = require("path");

const cacheDirectory = join(__dirname, ".cache", "puppeteer");

// PUPPETEER_CACHE_DIR overrides this config, and on Render it can point outside the
// project folder, which is not shipped to the running service. Force our path.
process.env.PUPPETEER_CACHE_DIR = cacheDirectory;

module.exports = {
  cacheDirectory,
  // Only full Chrome is used, so skip this extra ~200 MB download.
  "chrome-headless-shell": { skipDownload: true },
};
