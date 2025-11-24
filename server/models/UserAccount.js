import mongoose from 'mongoose'

const userAccountSchema = new mongoose.Schema({
  email: {
    type: String,
    sparse: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  guardianName: {
    type: String,
    required: true,
    trim: true
  },
  contactNumber: {
    type: String,
    required: true,
    trim: true
  },
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient'
  }],
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  }
}, {
  timestamps: true
})

export default mongoose.model('UserAccount', userAccountSchema)

