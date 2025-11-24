# MongoDB Atlas Setup Guide - Step by Step

This guide will walk you through setting up MongoDB Atlas (cloud database) for your Clinic System application.

## Step 1: Create MongoDB Atlas Account

1. **Go to MongoDB Atlas Website**
   - Visit: https://www.mongodb.com/cloud/atlas
   - Click **"Try Free"** or **"Sign Up"** button

2. **Sign Up**
   - Choose **"Sign up with Google"** (easiest) or create account with email
   - Fill in your details:
     - First Name
     - Last Name
     - Email Address
     - Password
   - Accept terms and conditions
   - Click **"Create your Atlas account"**

3. **Verify Email** (if required)
   - Check your email inbox
   - Click the verification link

## Step 2: Create a Free Cluster

1. **Choose Plan**
   - Select **"M0 FREE"** (Free Shared Cluster)
   - Click **"Create"**

2. **Choose Cloud Provider & Region**
   - **Cloud Provider**: Choose AWS, Google Cloud, or Azure (any is fine)
   - **Region**: Choose the region closest to you (e.g., `US East (N. Virginia)` or `Europe`)
   - Click **"Create Cluster"**

3. **Wait for Cluster Creation**
   - This takes 3-5 minutes
   - You'll see: "Your cluster is being created"
   - Wait until status shows: "Your cluster has been created"

## Step 3: Create Database User

1. **Go to Database Access**
   - In the left sidebar, click **"Database Access"**
   - Click **"Add New Database User"** button

2. **Configure User**
   - **Authentication Method**: Select **"Password"**
   - **Username**: Enter a username (e.g., `clinicadmin`)
   - **Password**: 
     - Click **"Autogenerate Secure Password"** (recommended)
     - **IMPORTANT**: Copy and save this password! You'll need it later.
     - Or create your own strong password
   - **Database User Privileges**: Select **"Atlas admin"** (default)
   - Click **"Add User"**

## Step 4: Configure Network Access

1. **Go to Network Access**
   - In the left sidebar, click **"Network Access"**
   - Click **"Add IP Address"** button

2. **Allow Access**
   - Click **"Allow Access from Anywhere"** button (for development)
     - This adds `0.0.0.0/0` (all IP addresses)
   - **OR** add your specific IP address for better security
   - Click **"Confirm"**

## Step 5: Get Connection String

1. **Go to Database**
   - In the left sidebar, click **"Database"**
   - Click **"Connect"** button on your cluster

2. **Choose Connection Method**
   - Select **"Connect your application"**

3. **Copy Connection String**
   - You'll see a connection string like:
     ```
     mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
     ```
   - **Click the copy button** to copy it
   - **IMPORTANT**: Replace `<username>` and `<password>` with your database user credentials

## Step 6: Configure Your Application

1. **Open your `.env` file**
   - Navigate to: `server/.env`

2. **Update MONGODB_URI**
   - Replace the connection string with your MongoDB Atlas connection string
   - Format:
     ```env
     MONGODB_URI=mongodb+srv://your-username:your-password@cluster0.xxxxx.mongodb.net/clinic-system?retryWrites=true&w=majority
     PORT=5000
     ```
   
   **Example:**
   ```env
   MONGODB_URI=mongodb+srv://clinicadmin:MySecurePassword123@cluster0.abc123.mongodb.net/clinic-system?retryWrites=true&w=majority
   PORT=5000
   ```

   **Important Notes:**
   - Replace `your-username` with your database username
   - Replace `your-password` with your database password
   - Replace `cluster0.xxxxx` with your actual cluster address
   - Keep `/clinic-system` at the end (this is your database name)
   - If your password has special characters, URL encode them:
     - `@` becomes `%40`
     - `#` becomes `%23`
     - `$` becomes `%24`
     - `%` becomes `%25`
     - `&` becomes `%26`

## Step 7: Test Connection

1. **Start Backend Server**
   ```bash
   cd server
   npm start
   ```

2. **Check for Success**
   - You should see:
     ```
     ✅ Connected to MongoDB
     🚀 Server running on port 5000
     📡 API available at http://localhost:5000/api
     ```

3. **If Connection Fails**
   - Check your `.env` file format
   - Verify username and password are correct
   - Ensure network access is configured (Step 4)
   - Check that your cluster is running (green status)

## Step 8: Verify Database Connection

1. **Check MongoDB Atlas Dashboard**
   - Go to **"Database"** → **"Browse Collections"**
   - After using your app, you should see collections appear:
     - `useraccounts`
     - `patients`
     - `appointments`
     - `healthsubmissions`
     - `notifications`

2. **Test Your Application**
   - Start frontend: `npm run dev`
   - Create a patient account
   - Check MongoDB Atlas to see if data appears

## Troubleshooting

### Error: "MongoServerError: Authentication failed"
- **Solution**: Check username and password in `.env` file
- Make sure password is URL-encoded if it has special characters

### Error: "MongooseServerSelectionError: connect ECONNREFUSED"
- **Solution**: 
  - Check network access settings (Step 4)
  - Verify cluster is running (should be green)
  - Check your internet connection

### Error: "MongoServerError: bad auth"
- **Solution**: 
  - Verify database user exists
  - Check username/password spelling
  - Try regenerating password in Database Access

### Connection String Format Issues
- Make sure there are no extra spaces
- Ensure password is properly URL-encoded
- Check that database name (`clinic-system`) is included

## Quick Reference

**Your Connection String Format:**
```
mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/DATABASE_NAME?retryWrites=true&w=majority
```

**Example:**
```
mongodb+srv://admin:MyPass123@cluster0.abc123.mongodb.net/clinic-system?retryWrites=true&w=majority
```

## Security Best Practices

1. **Never commit `.env` file to Git** (already in `.gitignore`)
2. **Use strong passwords** for database users
3. **Restrict IP access** in production (don't use `0.0.0.0/0`)
4. **Rotate passwords** regularly
5. **Use environment variables** in production deployments

## Next Steps

Once connected:
1. ✅ Your data will be stored in MongoDB Atlas
2. ✅ All patient accounts, appointments, and submissions will persist
3. ✅ You can view data in MongoDB Atlas dashboard
4. ✅ Your app will work from anywhere with internet access

---

**Need Help?**
- MongoDB Atlas Documentation: https://docs.atlas.mongodb.com/
- MongoDB Community Forum: https://developer.mongodb.com/community/forums/

