// Run once:  npm run seed:admin
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const { supabaseAdmin } = require('../config/supabase');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = (process.env.ADMIN_EMAIL || 'admin@evora.lk').toLowerCase();
    const password = process.env.ADMIN_PASSWORD || 'Admin@12345';

    if (await User.findOne({ email })) {
      console.log('Admin already exists:', email);
      return;
    }

    // 1) create in Supabase (already confirmed)
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (error) throw new Error(error.message);

    // 2) create profile in MongoDB
    await User.create({
      supabaseId: data.user.id,
      role: 'admin',
      firstName: 'Evora',
      lastName: 'Admin',
      email,
      acceptedTerms: true,
    });

    console.log('Admin created:', email);
  } catch (err) {
    console.error('Seed error:', err.message);
  } finally {
    await mongoose.disconnect();
  }
})();