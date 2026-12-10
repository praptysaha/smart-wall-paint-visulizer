
const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    projectName: {
        type: String,
        default: 'My Room Design'
    },

    originalImage: {
        type: String,
        required: true
    },

    editedImage: {
        type: String,
        required: true
    },

    selectedColor: {
        type: String,
        required: true
    },

    opacity: {
        type: Number,
        default: 0.4
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Project', projectSchema);
