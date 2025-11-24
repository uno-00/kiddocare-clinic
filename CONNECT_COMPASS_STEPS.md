# How to Connect Your Clinic System to MongoDB Compass

## You're Already Connected! ✅

I can see you have MongoDB Compass open and connected to "Ysa". 

## Steps to See Your Clinic System Database:

### Step 1: Start Your Server

Open a terminal and run:

```bash
cd server
npm start
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on port 5000
```

### Step 2: Create Some Data

Once your server is running:
1. Start your frontend (in another terminal):
   ```bash
   npm run dev
   ```

2. Use your application to:
   - Register a patient account
   - Create an appointment
   - Submit health information

### Step 3: Refresh MongoDB Compass

1. In MongoDB Compass, click the **refresh icon** (circular arrow) next to your connection name "Ysa"
2. The `clinic-system` database will appear in the list
3. Click on `clinic-system` to see your collections:
   - `useraccounts`
   - `patients`
   - `appointments`
   - `healthsubmissions`
   - `notifications`

## If You Don't See the Database

The database is created automatically when your app first saves data. If you don't see it:

1. **Make sure your server is running** and shows "✅ Connected to MongoDB"
2. **Create some data** using your application
3. **Refresh** MongoDB Compass (click the refresh button)

## Quick Connection Check

Your current connection string is:
```
mongodb://localhost:27017/clinic-system
```

This means:
- **Host**: `localhost` (same as your "Ysa" connection)
- **Port**: `27017` (default MongoDB port)
- **Database**: `clinic-system` (will be created automatically)

Since you're already connected to `localhost:27017` in Compass, you're all set! Just start your server and create some data.

