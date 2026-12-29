const multer = require('multer');
const crypto = require('crypto');
const path = require('path');

const ALLOWED_MIME_EXT = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = Object.values(ALLOWED_MIME_EXT).flat().includes(ext) ? ext : '.bin';
    cb(null, `part-${crypto.randomUUID()}${safeExt}`);
  },
});

const fileFilter = (req, file, cb) => {
  const baseName = path.basename(file.originalname).toLowerCase();
  const ext = path.extname(baseName);
  const allowedExts = ALLOWED_MIME_EXT[file.mimetype];

  // Block SVG (XSS risk), double extensions (e.g. a.php.jpg), and MIME/ext mismatches
  const parts = baseName.split('.');
  const hasSuspiciousDoubleExt =
    parts.length > 2 &&
    ['php', 'js', 'exe', 'sh', 'html', 'svg', 'bat', 'cmd'].some((bad) =>
      parts.slice(1, -1).includes(bad)
    );

  if (!allowedExts || !allowedExts.includes(ext) || hasSuspiciousDoubleExt) {
    return cb(new Error('Only genuine JPEG, PNG, and WebP image files are permitted.'));
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
});

module.exports = upload;
