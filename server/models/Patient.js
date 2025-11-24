import mongoose from 'mongoose'

const consultationSchema = new mongoose.Schema({
  date: {
    type: String,
    required: true
  },
  symptoms: {
    type: String,
    required: true
  },
  diagnosis: {
    type: String,
    required: true
  },
  prescription: {
    type: String,
    required: true
  }
}, { _id: true })

const vaccinationSchema = new mongoose.Schema({
  vaccineName: {
    type: String,
    required: true
  },
  dateAdministered: {
    type: String,
    required: true
  },
  nextDoseDate: String,
  status: {
    type: String,
    enum: ['Completed', 'Pending'],
    default: 'Completed'
  }
}, { _id: true })

const patientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  sex: {
    type: String,
    enum: ['Male', 'Female'],
    required: true
  },
  dateOfBirth: {
    type: String,
    required: true
  },
  parentName: {
    type: String,
    required: true,
    trim: true
  },
  contactNumber: {
    type: String,
    required: true,
    trim: true
  },
  allergies: {
    type: String,
    required: true,
    trim: true
  },
  accountId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'UserAccount',
    required: true
  },
  consultations: [consultationSchema],
  vaccinations: [vaccinationSchema]
}, {
  timestamps: true
})

export default mongoose.model('Patient', patientSchema)

