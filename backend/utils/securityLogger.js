const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'security.log');

const ensureLogDir = () => {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
};

const logSecurityEvent = (event, meta = {}) => {
  try {
    ensureLogDir();
    const entry = {
      timestamp: new Date().toISOString(),
      event,
      ...meta,
    };
    fs.appendFile(LOG_FILE, `${JSON.stringify(entry)}\n`, () => {});
  } catch {
    // Logging must never crash the request lifecycle
  }
};

module.exports = { logSecurityEvent, LOG_FILE };
