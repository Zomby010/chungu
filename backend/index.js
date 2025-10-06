const express = require('express');
const multer = require('multer');
const { Pool } = require('pg');
const path = require('path');

require('dotenv').config();

const app = express();
const port = 3000;

// PostgreSQL connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL, // Set this in your .env file
});

// Multer setup for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Middleware to parse JSON bodies
app.use(express.json());

// API endpoint to receive data and image
app.post('/api/data', upload.single('image'), async (req, res) => {
    try {
        const { name, description } = req.body;
        const image = req.file;

        if (!name || !description || !image) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Insert into PostgreSQL (assuming a table "items" with columns: id, name, description, image)
        const query = `
            INSERT INTO items (name, description, image)
            VALUES ($1, $2, $3)
            RETURNING id
        `;
        const values = [name, description, image.buffer];

        const result = await pool.query(query, values);

        res.status(201).json({ id: result.rows[0].id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});