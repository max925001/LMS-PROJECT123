import multer from "multer";
import path from "path";

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 60 * 1024 * 1024,
    },
    fileFilter: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();

        if (
            ext !== ".jpg" &&
            ext !== ".jpeg" &&
            ext !== ".png" &&
            ext !== ".mp4" &&
            ext !== ".mkv"
        ) {
            return cb(new Error(`Unsupported file type ${ext}`), false);
        }

        cb(null, true);
    },
});

export default upload;
