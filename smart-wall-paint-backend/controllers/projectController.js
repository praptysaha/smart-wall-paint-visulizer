
const Project = require('../models/Project');

// Save Room Design

exports.saveProject = async (req, res) => {
    try {
        const {
            projectName,
            originalImage,
            selectedColor,
            opacity
        } = req.body;

        console.log('PROJECT DEBUG:', {
            user: req.user,
            file: req.file ? req.file.filename : null,
            body: req.body
        });

        if (!req.file || !originalImage || !selectedColor) {
            return res.status(400).json({
                message: 'Please provide all required project details'
            });
        }

        const editedImage =
            `http://localhost:5000/uploads/${req.file.filename}`;

        const project = new Project({
            user: req.user.id,
            projectName: projectName || 'My Room Design',
            originalImage,
            editedImage,
            selectedColor,
            opacity: opacity ?? 0.4
        });

        await project.save();

        res.status(201).json({
            message: 'Project saved successfully!',
            project
        });

    } catch (error) {
        console.error('Save Project Error:', error);

        res.status(500).json({
            message: 'Failed to save project',
            error: error.message
        });
    }
};


// Get All Saved Projects of Logged-in User
exports.getMyProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            message: 'Projects fetched successfully!',
            count: projects.length,
            projects
        });

    } catch (error) {
        console.error('Get Projects Error:', error);

        res.status(500).json({
            message: 'Failed to fetch projects',
            error: error.message
        });
    }
};


 
// Delete Saved Project of Logged-in User
exports.deleteProject = async (req, res) => {
    try {
        const projectId = req.params.id;

        const project = await Project.findOne({
            _id: projectId,
            user: req.user.id
        });

        if (!project) {
            return res.status(404).json({
                message: 'Project not found or unauthorized'
            });
        }

        await Project.findOneAndDelete({
            _id: projectId,
            user: req.user.id
        });

        res.status(200).json({
            message: 'Project deleted successfully!'
        });

    } catch (error) {
        console.error('Delete Project Error:', error);

        res.status(500).json({
            message: 'Failed to delete project',
            error: error.message
        });
    }
};
