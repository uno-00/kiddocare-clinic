# MongoDB Compass Connection Guide

This guide will help you connect MongoDB Compass to your Clinic System database.

## What is MongoDB Compass?

MongoDB Compass is a GUI tool that allows you to:
- View and browse your database collections
- Query and filter data visually
- Edit documents directly
- Analyze database performance
- Manage indexes

## Option 1: Connect to Local MongoDB

If you're running MongoDB locally on your computer:

### Step 1: Install MongoDB (if not already installed)

1. Download MongoDB Community Server from: https://www.mongodb.com/try/download/community
2. Install MongoDB following the installation wizard
3. Start MongoDB service:
   - **Windows**: MongoDB should start automatically as a service
   - **Mac/Linux**: Run `mongod` in terminal

### Step 2: Connect with MongoDB Compass

1. **Open MongoDB Compass**
   - If you don't have it, download from: https://www.mongodb.com/try/download/compass

2. **Enter Connection String**
   - In the connection string field, enter:
     ```
     mongodb://localhost:27017
     ```
   - Or click "Fill in connection fields individually" and enter:
     - **Hostname**: `localhost`
     - **Port**: `27017`
     - **Authentication**: None (for local MongoDB)

3. **Click "Connect"**

4. **Select Database**
   - After connecting, you'll see a list of databases
   - Click on `clinic-system` to view your collections:
     - `useraccounts`
     - `patients`
     - `appointments`
     - `healthsubmissions`
     - `notifications`

## Option 2: Connect to MongoDB Atlas (Cloud)

If you're using MongoDB Atlas (cloud database):

### Step 1: Get Your Connection String from Atlas

1. **Log in to MongoDB Atlas**
   - Go to: https://cloud.mongodb.com/
   - Sign in to your account

2. **Navigate to Your Cluster**
   - Click on "Database" in the left sidebar
   - Click "Connect" on your cluster

3. **Choose Connection Method**
   - Select **"Connect using MongoDB Compass"**

4. **Copy Connection String**
   - You'll see a connection string like:
     ```
     mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
     ```
   - **IMPORTANT**: Replace `<password>` with your actual database password
   - The connection string should look like:
     ```
     mongodb+srv://myuser:mypassword123@cluster0.abc123.mongodb.net/?retryWrites=true&w=majority
     ```

### Step 2: Connect with MongoDB Compass

1. **Open MongoDB Compass**

2. **Paste Connection String**
   - Paste the connection string you copied from Atlas
   - Make sure the password is replaced (not `<password>`)

3. **Click "Connect"**

4. **Select Database**
   - After connecting, click on `clinic-system` database
   - You'll see all your collections

## Updating Your Application's .env File

After connecting with Compass, make sure your application uses the same connection string:

1. **Open** `server/.env` file

2. **For Local MongoDB:**
   ```env
   MONGODB_URI=mongodb://localhost:27017/clinic-system
   PORT=5000
   ```

3. **For MongoDB Atlas:**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/clinic-system?retryWrites=true&w=majority
   PORT=5000
   ```
   
   **Note**: Make sure to include `/clinic-system` at the end to specify the database name.

## Troubleshooting

### Can't Connect to Local MongoDB

**Problem**: Connection fails with "ECONNREFUSED"

**Solutions**:
- Make sure MongoDB is running:
  - **Windows**: Check Services (services.msc) for "MongoDB Server"
  - **Mac/Linux**: Run `mongod` in terminal
- Verify MongoDB is listening on port 27017
- Check firewall settings

### Can't Connect to MongoDB Atlas

**Problem**: Authentication failed or connection timeout

**Solutions**:
- Verify username and password are correct
- Check Network Access in Atlas dashboard:
  - Go to "Network Access" in Atlas
  - Make sure your IP address is allowed (or use `0.0.0.0/0` for all IPs)
- Ensure your password doesn't have special characters that need URL encoding:
  - `@` → `%40`
  - `#` → `%23`
  - `$` → `%24`
  - `%` → `%25`
- Verify the cluster is running (should show green status)

### Database Not Showing in Compass

**Problem**: Connected but don't see `clinic-system` database

**Solutions**:
- The database will only appear after your application creates it
- Start your server: `cd server && npm start`
- Use your application to create some data (register a patient, etc.)
- Refresh Compass (click the refresh button)
- The database and collections will appear automatically

### Collections Not Showing

**Problem**: Database exists but no collections visible

**Solutions**:
- Collections are created automatically when data is inserted
- Make sure your application has created some data:
  - Register a patient account
  - Create an appointment
  - Submit health information
- Refresh the database view in Compass

## Using MongoDB Compass

Once connected, you can:

### View Collections
- Click on `clinic-system` database
- See all collections listed
- Click on any collection to view documents

### Query Data
- Use the filter bar at the top
- Example filters:
  - `{ "email": "sarah@example.com" }` - Find user by email
  - `{ "status": "pending" }` - Find pending appointments
  - `{ "dateOfBirth": { "$gte": "2020-01-01" } }` - Find patients born after 2020

### Edit Documents
- Click on any document
- Click "Edit Document"
- Make changes and click "Update"

### Add Documents
- Click "INSERT DOCUMENT"
- Enter JSON data
- Click "Insert"

### Delete Documents
- Select a document
- Click the trash icon
- Confirm deletion

## Quick Reference

**Local MongoDB Connection:**
```
mongodb://localhost:27017
```

**MongoDB Atlas Connection:**
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

**Database Name:** `clinic-system`

**Collections:**
- `useraccounts` - Patient user accounts
- `patients` - Patient records
- `appointments` - Appointment bookings
- `healthsubmissions` - Health form submissions
- `notifications` - Admin notifications

## Next Steps

1. ✅ Connect MongoDB Compass using one of the methods above
2. ✅ Start your server: `cd server && npm start`
3. ✅ Use your application to create some data
4. ✅ View the data in MongoDB Compass
5. ✅ Explore and manage your database visually

---

**Need Help?**
- MongoDB Compass Documentation: https://www.mongodb.com/docs/compass/
- MongoDB Community Forum: https://developer.mongodb.com/community/forums/

