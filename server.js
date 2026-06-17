const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS (so your frontend can connect)
app.use(cors());
app.use(express.json());

// Store locations in memory (will reset on server restart)
const locations = [];

// ============================================
// ENDPOINT 1: Receive location from driver
// ============================================
app.post('/api/location', (req, res) => {
    const { driverId, deliveryId, latitude, longitude, accuracy, timestamp } = req.body;
    
    console.log('📍 NEW LOCATION RECEIVED:');
    console.log(`   Driver: ${driverId}`);
    console.log(`   Delivery: ${deliveryId || 'N/A'}`);
    console.log(`   📍 ${latitude}, ${longitude}`);
    console.log(`   🎯 Accuracy: ${accuracy}m`);
    console.log(`   🕐 Time: ${timestamp}`);
    console.log('─'.repeat(50));
    
    // Save location
    const locationData = {
        driverId,
        deliveryId: deliveryId || 'N/A',
        latitude,
        longitude,
        accuracy,
        timestamp,
        receivedAt: new Date().toISOString()
    };
    locations.push(locationData);
    
    // Send success response
    res.json({
        success: true,
        message: 'Location saved successfully',
        data: locationData
    });
});

// ============================================
// ENDPOINT 2: Get all locations
// ============================================
app.get('/api/locations', (req, res) => {
    res.json({
        total: locations.length,
        locations: locations
    });
});

// ============================================
// ENDPOINT 3: Get location for specific driver
// ============================================
app.get('/api/location/driver/:driverId', (req, res) => {
    const driverLocations = locations.filter(l => l.driverId === req.params.driverId);
    const latest = driverLocations[driverLocations.length - 1] || null;
    
    if (latest) {
        res.json({
            found: true,
            total: driverLocations.length,
            latest: latest,
            all: driverLocations
        });
    } else {
        res.json({
            found: false,
            message: 'No location found for this driver'
        });
    }
});

// ============================================
// ENDPOINT 4: Get location for specific delivery
// ============================================
app.get('/api/location/delivery/:deliveryId', (req, res) => {
    const deliveryLocation = locations.find(l => l.deliveryId === req.params.deliveryId);
    
    if (deliveryLocation) {
        res.json({
            found: true,
            data: deliveryLocation
        });
    } else {
        res.json({
            found: false,
            message: 'No location found for this delivery'
        });
    }
});

// ============================================
// ENDPOINT 5: Home page - check if server is running
// ============================================
app.get('/', (req, res) => {
    res.send(`
        <h1>📍 Location Tracker API</h1>
        <p>✅ Server is running!</p>
        <p>📊 Total locations received: <strong>${locations.length}</strong></p>
        <hr>
        <h3>Available Endpoints:</h3>
        <ul>
            <li><a href="/api/locations">/api/locations</a> - View all locations</li>
            <li><a href="/api/location/driver/TEST001">/api/location/driver/:driverId</a> - Get driver's location</li>
            <li><a href="/api/location/delivery/DEL123">/api/location/delivery/:deliveryId</a> - Get delivery location</li>
        </ul>
        <hr>
        <p>📤 POST to /api/location to send location</p>
    `);
});

// ============================================
// Start the server
// ============================================
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📡 Test your API at:`);
    console.log(`   http://localhost:${PORT}/api/locations`);
    console.log(`   http://localhost:${PORT}/`);
});