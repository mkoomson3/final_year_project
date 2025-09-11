// Load environment variables first
require('dotenv').config();

const { supabase } = require('../../config/supabase');
const fs = require('fs');
const path = require('path');

class DatabaseMigration {
  constructor() {
    this.schemaPath = path.join(__dirname, '../../sql/schema.sql');
  }

  // Run the database schema
  async runSchema() {
    try {
      console.log('📋 Reading schema file...');
      const schema = fs.readFileSync(this.schemaPath, 'utf8');
      
      console.log('🚀 Running database schema...');
      
      // Split the schema into individual statements
      const statements = schema
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0);

      for (const statement of statements) {
        console.log(`Executing: ${statement.substring(0, 50)}...`);
        const { error } = await supabase.rpc('exec_sql', { sql: statement });
        
        if (error) {
          console.error(`❌ Error executing statement: ${error.message}`);
          // Continue with next statement for now
        }
      }

      console.log('✅ Database schema setup completed!');
    } catch (error) {
      console.error('❌ Error setting up database schema:', error.message);
      throw error;
    }
  }

  // Create a simple SQL execution function (this needs to be created in Supabase)
  async createSQLFunction() {
    try {
      console.log('🔧 Creating SQL execution function...');
      
      const functionSQL = `
        CREATE OR REPLACE FUNCTION exec_sql(sql text)
        RETURNS void
        LANGUAGE plpgsql
        SECURITY DEFINER
        AS $$
        BEGIN
          EXECUTE sql;
        END;
        $$;
      `;

      // This would need to be run manually in Supabase SQL editor
      console.log('⚠️  Please run this function in your Supabase SQL editor:');
      console.log(functionSQL);
      
    } catch (error) {
      console.error('❌ Error creating SQL function:', error.message);
      throw error;
    }
  }

  // Test database connection
  async testConnection() {
    try {
      console.log('🔍 Testing Supabase connection...');
      
      const { data, error } = await supabase
        .from('users')
        .select('count')
        .limit(1);
      
      if (error && error.code !== '42P01') { // 42P01 = relation does not exist
        throw error;
      }
      
      console.log('✅ Supabase connection successful!');
      return true;
    } catch (error) {
      console.error('❌ Supabase connection failed:', error.message);
      return false;
    }
  }

  // Create sample data
  async createSampleData() {
    try {
      console.log('📦 Creating sample data...');

      // Create a sample admin user
      const adminUser = {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123', // This will be hashed by the User model
        role: 'admin',
        is_admin: true
      };

      const { data: adminData, error: adminError } = await supabase
        .from('users')
        .insert([adminUser])
        .select()
        .single();

      if (adminError && adminError.code !== '23505') { // 23505 = unique violation
        throw adminError;
      }

      if (adminData) {
        console.log('✅ Admin user created:', adminData.email);
      } else {
        console.log('ℹ️  Admin user already exists');
      }

      // Create sample seller
      const sellerUser = {
        name: 'Sample Seller',
        email: 'seller@example.com',
        password: 'seller123',
        role: 'seller'
      };

      const { data: sellerData, error: sellerError } = await supabase
        .from('users')
        .insert([sellerUser])
        .select()
        .single();

      if (sellerError && sellerError.code !== '23505') {
        throw sellerError;
      }

      if (sellerData) {
        console.log('✅ Seller user created:', sellerData.email);
        
        // Create sample products
        const sampleProducts = [
          {
            name: 'Classic White T-Shirt',
            description: 'A comfortable and stylish white t-shirt perfect for casual wear.',
            price: 29.99,
            category: 'mens',
            dress_type: ['casual'],
            size: ['S', 'M', 'L', 'XL'],
            color: ['white'],
            images: ['/images/1_men.avif'],
            stock: 50,
            seller_id: sellerData.id,
            is_featured: true
          },
          {
            name: 'Elegant Black Dress',
            description: 'A beautiful black dress suitable for formal occasions.',
            price: 89.99,
            category: 'womens',
            dress_type: ['formal'],
            size: ['XS', 'S', 'M', 'L'],
            color: ['black'],
            images: ['/images/1_women.avif'],
            stock: 25,
            seller_id: sellerData.id,
            is_featured: true
          }
        ];

        const { data: productsData, error: productsError } = await supabase
          .from('products')
          .insert(sampleProducts)
          .select();

        if (productsError) {
          console.log('ℹ️  Sample products may already exist');
        } else {
          console.log(`✅ Created ${productsData.length} sample products`);
        }
      }

      console.log('✅ Sample data creation completed!');
    } catch (error) {
      console.error('❌ Error creating sample data:', error.message);
      throw error;
    }
  }

  // Run full migration
  async runMigration() {
    try {
      console.log('🚀 Starting Supabase migration...\n');
      
      await this.testConnection();
      console.log('');
      
      // Note: Schema needs to be run manually in Supabase
      console.log('⚠️  MANUAL STEP REQUIRED:');
      console.log('Please copy the contents of sql/schema.sql and run it in your Supabase SQL editor.\n');
      
      // Wait for user confirmation
      console.log('After running the schema, you can create sample data by running:');
      console.log('node src/utils/migration.js --sample-data\n');
      
    } catch (error) {
      console.error('❌ Migration failed:', error.message);
      process.exit(1);
    }
  }
}

// CLI usage
if (require.main === module) {
  const migration = new DatabaseMigration();
  
  const args = process.argv.slice(2);
  
  if (args.includes('--sample-data')) {
    migration.createSampleData()
      .then(() => {
        console.log('✅ Sample data migration completed!');
        process.exit(0);
      })
      .catch((error) => {
        console.error('❌ Sample data migration failed:', error.message);
        process.exit(1);
      });
  } else {
    migration.runMigration()
      .then(() => {
        console.log('✅ Migration setup completed!');
        process.exit(0);
      })
      .catch((error) => {
        console.error('❌ Migration failed:', error.message);
        process.exit(1);
      });
  }
}

module.exports = DatabaseMigration;
