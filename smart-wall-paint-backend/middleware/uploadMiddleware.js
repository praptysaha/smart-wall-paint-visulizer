
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Upload folder: D:\unifiedmentor\uploads
const uploadPath = path.resolve(__dirname, '../../uploads');

console.log('UPLOAD FOLDER PATH:', uploadPath);

// Create uploads folder if it does not exist
if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
}

// Image storage settings
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        console.log('PROCESS ID:', process.pid);
        console.log('MIDDLEWARE FILE:', __filename);
        console.log('ACTUAL UPLOAD DESTINATION:', uploadPath);

        cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + file.originalname;
        cb(null, uniqueName);
    }
});

// Only allow image files

const fileFilter = (req, file, cb) => {

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    const ext = path.extname(file.originalname).toLowerCase();

    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];

    const isValid =
        allowedTypes.includes(file.mimetype) &&
        allowedExtensions.includes(ext);

    if (isValid) {
        cb(null, true);
    } else {
        cb(new Error('Only JPG, JPEG, PNG and WEBP images are allowed!'));
    }
};


// Multer configuration
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

module.exports = upload;
