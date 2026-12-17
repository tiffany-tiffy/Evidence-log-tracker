import mongoose from 'mongoose';

export const STATUSES = ['Collected', 'In Lab', 'Analysed', 'Returned'];

const custodySchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    by: { type: String, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const evidenceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    code: { type: String, required: true }, // EV-001
    description: { type: String, required: true, trim: true, maxlength: 500 },
    collectedBy: { type: String, required: true, trim: true, maxlength: 100 },
    date: { type: String, required: true },
    status: { type: String, enum: STATUSES, default: 'Collected' },
    custody: [custodySchema],
  },
  { timestamps: true }
);

// One user cannot have two items with the same code
evidenceSchema.index({ user: 1, code: 1 }, { unique: true });

// Shape of the data sent to the frontend
evidenceSchema.methods.toClient = function () {
  return {
    id: this.code,
    description: this.description,
    collectedBy: this.collectedBy,
    date: this.date,
    status: this.status,
    custody: this.custody.map((c) => ({ status: c.status, by: c.by, at: c.at })),
  };
};

export default mongoose.model('Evidence', evidenceSchema);
