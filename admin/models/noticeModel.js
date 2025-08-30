// const mongoose = require('mongoose');
import mongoose from 'mongoose';

const noticeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  eventFor: { type: String, enum: ['all', 'faculty', 'students'], required: true },
  grade: { type: String }, 
  startDate: { type: Date, default: Date.now },
  description: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Notice = mongoose.model('Notice', noticeSchema);

export default Notice;
