import mongoose from 'mongoose'

const fileSchema = new mongoose.Schema({
  name: String,
  size: Number,
  type: String,
  url: String
}, { _id: false })

const healthSubmissionSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  patientName: {
    type: String,
    required: true
  },
  guardianName: {
    type: String,
    required: true
  },
  contactNumber: {
    type: String,
    required: true
  },
  symptoms: {
    type: String,
    required: true
  },
  duration: {
    type: String,
    required: true
  },
  medicalHistory: String,
  files: [fileSchema],
  status: {
    type: String,
    enum: ['submitted', 'reviewed'],
    default: 'submitted'
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  reviewedAt: Date,
  reviewedBy: String
}, {
  timestamps: true
})

export default mongoose.model('HealthSubmission', healthSubmissionSchema)

