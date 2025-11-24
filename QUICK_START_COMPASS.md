# Quick Start: Connect MongoDB Compass

## Your Current Setup

Your application is configured to connect to:
- **Database**: `clinic-system`
- **Connection**: `mongodb://localhost:27017/clinic-system`

## Connect MongoDB Compass - 3 Simple Steps

### Step 1: Install MongoDB Compass (if needed)

Download from: https://www.mongodb.com/try/download/compass

### Step 2: Connect to Local MongoDB

1. Open MongoDB Compass
2. In the connection string field, enter:
   ```
   mongodb://localhost:27017
   ```
3. Click **"Connect"**

### Step 3: View Your Database

1. After connecting, you'll see a list of databases
2. Click on **`clinic-system`** to view your collections
3. Collections will appear automatically when your app creates data:
   - `useraccounts` - Patient accounts
   - `patients` - Patient records  
   - `appointments` - Appointments
   - `healthsubmissions` - Health forms
   - `notifications` - Admin notifications

## If MongoDB is Not Running Locally

### Option A: Install Local MongoDB

1. Download MongoDB Community Server: https://www.mongodb.com/try/download/community
2. Install and start MongoDB service
3. Then connect with Compass using `mongodb://localhost:27017`

### Option B: Use MongoDB Atlas (Cloud)

1. Follow the guide in `MONGODB_SETUP_GUIDE.md` to set up Atlas
2. Get your connection string from Atlas
3. Update `server/.env` with your Atlas connection string
4. Connect Compass using the Atlas connection string

## Test Your Connection

1. Start your server:
   ```bash
   cd server
   npm start
   ```

2. You should see:
   ```
   ✅ Connected to MongoDB
   🚀 Server running on port 5000
   ```

3. Use your app to create some data (register a patient, etc.)

4. Refresh MongoDB Compass to see the data appear!

## Need More Help?

See `MONGODB_COMPASS_GUIDE.md` for detailed instructions and troubleshooting.

