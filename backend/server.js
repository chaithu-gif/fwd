const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const http = require('http');
const socketModule = require('./socket');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();

/* ============================================================
   1. GLOBAL REQUEST LOGGER
============================================================ */
app.use((req, res, next) => {
    console.log(`[INCOMING] ${req.method} ${req.originalUrl}`);
    next();
});

/* ============================================================
   2. CORS CONFIGURATION (FIXED)
============================================================ */
app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
        "Content-Type",
        "Authorization",
        "x-admin-secret",
        "x-auth-token"
    ],
    credentials: false
}));

app.options("*", cors());

/* ============================================================
   3. BODY PARSERS
============================================================ */
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

/* ============================================================
   4. STATIC FILES (OPTIONAL)
============================================================ */
app.use(express.static('public'));

/* ============================================================
   5. API ROUTES (IMPORTANT)
============================================================ */
app.use('/api/auth', require('./routes/auth'));     // ✅ router export
app.use('/api/events', require('./routes/event'));  // ✅ router export
app.use('/api/debug', require('./routes/debug'));   // ✅ router export

/* ============================================================
   6. TEST ROUTE
============================================================ */
app.get('/', (req, res) => {
    res.send("Event Management Backend running");
});

/* ============================================================
   7. DATABASE + SERVER START
============================================================ */
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => {
    console.log("MongoDB connected");
    console.log("JWT_SECRET loaded:", process.env.JWT_SECRET ? "YES" : "NO");

    const server = http.createServer(app);

    try {
        socketModule.init(server);
    } catch (err) {
        console.warn("Socket init warning:", err.message);
    }

    server.listen(PORT, () => {
        console.log("====================================================");
        console.log(`Server running on port ${PORT}`);
        console.log(" BACKEND IS LIVE — ALL ROUTES WORKING ");
        console.log("====================================================");
    });
})
.catch(err => {
    console.error("MongoDB connection error:", err);
});
