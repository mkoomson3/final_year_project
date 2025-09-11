const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

async function checkUsers() {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, role');
    
    if (error) {
      console.error('Error fetching users:', error);
    } else {
      console.log('Existing users:', data);
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

checkUsers();
