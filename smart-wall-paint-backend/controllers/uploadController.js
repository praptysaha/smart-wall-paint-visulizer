
const uploadImage = (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: 'Please upload an image!'
            });
        }

        res.status(200).json({
            message: 'Image uploaded successfully!',
            image: {
                filename: req.file.filename,
                path: `/uploads/${req.file.filename}`,
                size: req.file.size
            }
        });

    } catch (error) {
        res.status(500).json({
            message: 'Image upload failed',
            error: error.message
        });
    }
};

module.exports = { uploadImage };
