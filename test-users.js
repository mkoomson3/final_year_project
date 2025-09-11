const { supabase } = require('./config/supabase');

async function testUsers() {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, role')
      .limit(5);

    if (error) throw error;

    console.log('Users in database:', data);
  } catch (error) {
    console.error('Error:', error);
  }
}

testUsers();
