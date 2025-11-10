const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();

// --- MIDDLEWARE ---
app.use(express.json()); // Parses incoming JSON requests
app.use(cors());         // Enables Cross-Origin Resource Sharing

// --- DATABASE CONNECTION ---
// NOTE: Ensure your password and database name are correct.
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root', // Replace with your actual password
    database: 'todo'  // Replace with your actual database name
});

db.connect((err) => {
    if (err) {
        console.error("Database connection failed:", err);
        return;
    }
    console.log("Database connected successfully");
});

// --- ROUTES ---

// GET / : Fetch all items
app.get('/', (req, res) => {
    // Select ID and itemDescription from the table
    db.query('SELECT ID, itemDescription FROM todoItems ORDER BY ID DESC', (err, result) => {
        if (err) {
            console.error("Error fetching items:", err);
            return res.status(500).send("Error fetching items from database.");
        }
        res.status(200).json(result);
    });
});

// POST /add-item : Add new item
app.post('/add-item', (req, res) => {
    const itemText = req.body.text;
    
    // Parameterized query using '?'
    const sql = 'INSERT INTO todoItems (itemDescription) VALUES (?)';
    
    db.query(sql, [itemText], (err, result) => {
        if (err) {
            console.error("Error inserting item:", err);
            return res.status(500).send("Error inserting item."); 
        }
        
        // Send a 201 Created response with the ID of the new item
        res.status(201).json({ 
            message: "Item added successfully", 
            id: result.insertId,
            itemDescription: itemText
        });
    });
});

// PUT /edit-item : Edit existing item
app.put('/edit-item', (req, res) => {
    const { ID, itemDescription } = req.body;
    
    // Parameterized query
    const sql = 'UPDATE todoItems SET itemDescription = ? WHERE ID = ?';
    
    db.query(sql, [itemDescription, ID], (err, result) => {
        if (err) {
            console.error("Error updating item:", err);
            return res.status(500).send("Error updating item.");
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).send("Item not found or no change made.");
        }
        
        res.status(200).json({ message: "Item updated successfully" });
    });
});

// DELETE /delete-item : Delete an item
app.delete('/delete-item', (req, res) => {
    const itemID = req.body.ID;
    
    // Parameterized query
    const sql = 'DELETE FROM todoItems WHERE ID = ?';
    
    db.query(sql, [itemID], (err, result) => {
        if (err) {
            console.error("Error deleting item:", err);
            return res.status(500).send("Error deleting item.");
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).send("Item not found.");
        }
        
        res.status(200).json({ message: "Item deleted successfully" });
    });
});

// --- LISTENER ---
app.listen(3000, () => {
    console.log("Server is running on port 3000");
});