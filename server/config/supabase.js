const { createClient } = require('@supabase/supabase-js');

const options = { auth: { autoRefreshToken: false, persistSession: false } };

// New client per auth request, so one user's session never leaks into another's
const createAuthClient = () =>
  createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, options);

// Admin client: verify tokens, create/delete users (backend only, never expose)
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  options
);

module.exports = { createAuthClient, supabaseAdmin };