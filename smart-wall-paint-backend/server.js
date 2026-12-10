
require('dotenv').config();

console.log('Server JWT Secret Loaded:', !!process.env.JWT_SECRET);

const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const uploadRoutes = require('./routes/uploadRoutes'); 
const projectRoutes = require('./routes/projectRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/upload', uploadRoutes); 
app.use('/api/projects', projectRoutes);

app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));
// Home Route
app.get('/', (req, res) => {
    res.send('Smart Wall Paint Backend Running...');
});

// Start Server
const startServer = async () => {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
