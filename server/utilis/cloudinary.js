import streamifier from "streamifier";
import cloudinary from "cloudinary";

export const uploadToCloudinary = (buffer, options = {}) => {
    return new Promise((resolve, reject) => {

        const stream = cloudinary.v2.uploader.upload_stream(
            options,
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        streamifier.createReadStream(buffer).pipe(stream);

    });
};