# MongoDB Setup Guide

## Quick Start

### 1. Install Backend Dependencies
```bash
cd server
npm install
```

### 2. Configure MongoDB Connection

Create a `.env` file in the `server` directory:

**For Local MongoDB:**
```env
MONGODB_URI=mongodb://localhost:27017/clinic-system
PORT=5000
```

**For MongoDB Atlas (Cloud):**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get your connection string
4. Replace username, password, and cluster name:
```env
MONGODB_URI=mongodb+srv://your-username:your-password@cluster0.xxxxx.mongodb.net/clinic-system?retryWrites=true&w=majority
PORT=5000
```

### 3. Start Backend Server
```bash
cd server
npm start
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on port 5000
📡 API available at http://localhost:5000/api
```

### 4. Start Frontend (in a new terminal)
```bash
# From root directory
npm run dev
```

## MongoDB Atlas Setup (Recommended)

1. **Create Account**: Sign up at https://www.mongodb.com/cloud/atlas
2. **Create Cluster**: Choose free tier (M0)
3. **Database Access**: 
   - Create a database user
   - Set username and password
4. **Network Access**: 
   - Add IP address (0.0.0.0/0 for all IPs, or your specific IP)
5. **Get Connection String**:
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database password

## Troubleshooting

### Connection Issues
- Make sure MongoDB is running (if using local)
- Check your connection string in `.env`
- Verify network access in MongoDB Atlas
- Check firewall settings

### Port Already in Use
- Change PORT in `.env` file
- Or stop the process using port 5000

### API Not Working
- Ensure backend server is running
- Check browser console for errors
- Verify proxy settings in `vite.config.js`

## Testing the Connection

Once both servers are running:
1. Open browser to `http://localhost:5173`
2. Try creating a patient account
3. Check MongoDB to see if data is saved
4. Login as admin to see notifications

