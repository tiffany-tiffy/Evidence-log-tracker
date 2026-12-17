import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true, minlength: 3, maxlength: 30 },
    usernameLower: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    // Used to create IDs like EV-001, EV-002 for each user
    evidenceCounter: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
