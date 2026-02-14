/**
 * DUMMY BACKEND - MONGODB CONFIGURATION
 * 
 * This file is a placeholder for future backend integration.
 * It does not connect to a real database.
 */

const mongoose = require('mongoose');

// Dummy Connection String
const DUMMY_MONGODB_URI = 'mongodb+srv://dummy_user:dummy_password@cluster0.example.mongodb.net/reading_tracker?retryWrites=true&w=majority';

/**
 * Dummy Connect function
 */
async function connectToDatabase() {
    console.log('--- DUMMY BACKEND LOG ---');
    console.log('Attempting to connect to MongoDB...');

    // Simulate connection delay
    return new Promise((resolve) => {
        setTimeout(() => {
            console.log('Successfully connected to [DUMMY] MongoDB!');
            console.log('Reading Tracker local-first architecture is active.');
            console.log('-------------------------');
            resolve(true);
        }, 1000);
    });
}

// Dummy Schema for User
const dummyUserSchema = new mongoose.Schema({
    fullname: String,
    email: { type: String, unique: true },
    passwordHash: String,
    createdAt: { type: Date, default: Date.now }
});

// Dummy Model
const DummyUser = mongoose.model('DummyUser', dummyUserSchema);

module.exports = {
    connectToDatabase,
    DummyUser
};
