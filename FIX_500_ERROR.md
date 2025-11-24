# Fixing 500 Internal Server Error

## The Problem

You're seeing a **500 Internal Server Error** in the browser console. This typically happens when:

1. **MongoDB is not connected** - The most common cause
2. **Database queries fail** - When MongoDB connection is unavailable
3. **Server errors** - Unhandled exceptions in routes

## What I've Fixed

### 1. ✅ Added MongoDB Connection Check Middleware
- Server now checks if MongoDB is connected before processing requests
- Returns helpful error message (503 Service Unavailable) instead of 500
- Health check endpoint still works even if MongoDB is disconnected

### 2. ✅ Improved Error Handling
- All routes now have better error logging
- More descriptive error messages
- Global error handler catches unhandled errors

### 3. ✅ Enhanced Server Logging
- Server now shows MongoDB connection status on startup
- Better error messages in console

## How to Fix the 500 Error

### Step 1: Check MongoDB Connection

**Check your server terminal output.** You should see one of these:

✅ **Connected:**
```
✅ Connected to MongoDB
📊 Database: clinic-system
🌐 Host: localhost
🚀 Server running on port 5001
📡 API available at http://localhost:5001/api
📊 MongoDB Status: ✅ Connected
```

❌ **Not Connected:**
```
❌ MongoDB connection error: [error message]
💡 Troubleshooting:
1. Check if MongoDB is running locally
2. Verify your .env file has correct MONGODB_URI
3. For MongoDB Atlas, check network access settings
4. Ensure connection string is correct

🚀 Server running on port 5001
📡 API available at http://localhost:5001/api
📊 MongoDB Status: ❌ Not Connected
```

### Step 2: Fix MongoDB Connection

#### Option A: Start Local MongoDB

1. **Check if MongoDB is installed:**
   ```bash
   mongod --version
   ```

2. **Start MongoDB service (Windows):**
   - Open Services (Win+R, type `services.msc`)
   - Find "MongoDB Server" service
   - Right-click → Start

3. **Or start MongoDB manually:**
   ```bash
   mongod
   ```

#### Option B: Use MongoDB Atlas (Cloud)

1. **Get your connection string from MongoDB Atlas**
2. **Update `server/.env`:**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/clinic-system?retryWrites=true&w=majority
   PORT=5001
   ```

3. **Restart your server:**
   ```bash
   cd server
   npm start
   ```

### Step 3: Verify Connection

1. **Check server terminal** - Should show "✅ Connected to MongoDB"
2. **Test health endpoint:**
   ```bash
   curl http://localhost:5001/api/health
   ```
   Should return:
   ```json
   {
     "status": "OK",
     "message": "Server is running",
     "database": "connected"
   }
   ```

3. **Refresh your browser** - The 500 error should be gone

## Testing After Fix

1. **Start server:**
   ```bash
   cd server
   npm start
   ```

2. **Start frontend (new terminal):**
   ```bash
   npm run dev
   ```

3. **Open browser console** - Should see no 500 errors

4. **Try using the app:**
   - Register a patient
   - Create an appointment
   - Check MongoDB Compass to see data

## New Error Messages

With the fixes, you'll now see more helpful errors:

### If MongoDB Not Connected:
```json
{
  "message": "Database connection not available. Please check MongoDB connection.",
  "error": "MongoDB not connected",
  "readyState": 0
}
```

### If Database Query Fails:
```json
{
  "message": "Failed to fetch patients",
  "error": "Database error"
}
```

## Troubleshooting Checklist

- [ ] MongoDB is running (local) or Atlas cluster is active (cloud)
- [ ] `.env` file has correct `MONGODB_URI`
- [ ] Server shows "✅ Connected to MongoDB" in terminal
- [ ] Port 5001 is not blocked by firewall
- [ ] Network access configured in MongoDB Atlas (if using cloud)
- [ ] Connection string format is correct (no typos)

## Still Getting 500 Error?

1. **Check server terminal** for specific error messages
2. **Check browser console** for the exact API endpoint failing
3. **Test individual endpoints:**
   ```bash
   curl http://localhost:5001/api/patients
   curl http://localhost:5001/api/appointments
   curl http://localhost:5001/api/notifications
   ```

4. **Share the error message** from server terminal for more help

---

**The most common fix:** Make sure MongoDB is running and connected! 🎯

