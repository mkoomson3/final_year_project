const { supabase } = require('../../config/supabase');

class Product {
  constructor(productData) {
    Object.assign(this, productData);
  }

  // Create a new product
  static async create(productData) {
    try {
      const { data, error } = await supabase
        .from('products')
        .insert([productData])
        .select()
        .single();

      if (error) throw error;
      return new Product(data);
    } catch (error) {
      throw new Error(`Error creating product: ${error.message}`);
    }
  }

  // Find product by ID
  static async findById(id) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          users!products_seller_id_fkey (
            id,
            name,
            email
          )
        `)
        .eq('id', id)
        .eq('is_active', true)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null; // No rows found
        throw error;
      }
      
      return new Product(data);
    } catch (error) {
      throw new Error(`Error finding product: ${error.message}`);
    }
  }

  // Find all products with filters and pagination
  static async findAll(page = 1, limit = 12, filters = {}) {
    try {
      let query = supabase
        .from('products')
        .select(`
          *,
          users!products_seller_id_fkey (
            id,
            name
          )
        `, { count: 'exact' })
        .eq('is_active', true);

      // Apply filters
      if (filters.category) {
        query = query.eq('category', filters.category);
      }
      
      if (filters.seller_id) {
        query = query.eq('seller_id', filters.seller_id);
      }
      
      if (filters.dress_type) {
        query = query.contains('dress_type', [filters.dress_type]);
      }
      
      if (filters.size) {
        query = query.contains('size', [filters.size]);
      }
      
      if (filters.color) {
        query = query.contains('color', [filters.color]);
      }
      
      if (filters.min_price) {
        query = query.gte('price', filters.min_price);
      }
      
      if (filters.max_price) {
        query = query.lte('price', filters.max_price);
      }
      
      if (filters.search) {
        query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }

      // Apply sorting
      const sortBy = filters.sort_by || 'created_at';
      const sortOrder = filters.sort_order === 'asc' ? { ascending: true } : { ascending: false };
      query = query.order(sortBy, sortOrder);

      // Apply pagination
      const offset = (page - 1) * limit;
      query = query.range(offset, offset + limit - 1);

      const { data, error, count } = await query;

      if (error) throw error;

      return {
        products: data.map(product => new Product(product)),
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      };
    } catch (error) {
      throw new Error(`Error finding products: ${error.message}`);
    }
  }

  // Find featured products
  static async findFeatured(limit = 6) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          users!products_seller_id_fkey (
            id,
            name
          )
        `)
        .eq('is_active', true)
        .eq('is_featured', true)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data.map(product => new Product(product));
    } catch (error) {
      throw new Error(`Error finding featured products: ${error.message}`);
    }
  }

  // Find products by category
  static async findByCategory(category, page = 1, limit = 12) {
    return await Product.findAll(page, limit, { category });
  }

  // Search products
  static async search(searchTerm, page = 1, limit = 12, filters = {}) {
    return await Product.findAll(page, limit, { ...filters, search: searchTerm });
  }

  // Update product
  async update(updateData) {
    try {
      const { data, error } = await supabase
        .from('products')
        .update(updateData)
        .eq('id', this.id)
        .select()
        .single();

      if (error) throw error;
      
      Object.assign(this, data);
      return this;
    } catch (error) {
      throw new Error(`Error updating product: ${error.message}`);
    }
  }

  // Delete product (soft delete by setting is_active to false)
  async delete() {
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_active: false })
        .eq('id', this.id);

      if (error) throw error;
      this.is_active = false;
      return true;
    } catch (error) {
      throw new Error(`Error deleting product: ${error.message}`);
    }
  }

  // Hard delete product
  async hardDelete() {
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', this.id);

      if (error) throw error;
      return true;
    } catch (error) {
      throw new Error(`Error hard deleting product: ${error.message}`);
    }
  }

  // Update stock
  async updateStock(quantity) {
    try {
      const newStock = Math.max(0, this.stock + quantity);
      
      const { data, error } = await supabase
        .from('products')
        .update({ stock: newStock })
        .eq('id', this.id)
        .select()
        .single();

      if (error) throw error;
      
      this.stock = data.stock;
      return this;
    } catch (error) {
      throw new Error(`Error updating stock: ${error.message}`);
    }
  }

  // Increment views
  async incrementViews() {
    try {
      const { error } = await supabase
        .from('products')
        .update({ views: this.views + 1 })
        .eq('id', this.id);

      if (error) throw error;
      this.views += 1;
      return this;
    } catch (error) {
      throw new Error(`Error incrementing views: ${error.message}`);
    }
  }

  // Get product reviews
  async getReviews(page = 1, limit = 10) {
    try {
      const offset = (page - 1) * limit;
      
      const { data, error, count } = await supabase
        .from('reviews')
        .select(`
          *,
          users (
            id,
            name
          )
        `, { count: 'exact' })
        .eq('product_id', this.id)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        reviews: data,
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      };
    } catch (error) {
      throw new Error(`Error getting product reviews: ${error.message}`);
    }
  }

  // Calculate and update rating
  async updateRating() {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select('rating')
        .eq('product_id', this.id);

      if (error) throw error;

      if (data.length === 0) {
        await this.update({ rating: 0, review_count: 0 });
        return this;
      }

      const totalRating = data.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = Math.round((totalRating / data.length) * 100) / 100; // Round to 2 decimal places

      await this.update({ 
        rating: averageRating, 
        review_count: data.length 
      });

      return this;
    } catch (error) {
      throw new Error(`Error updating rating: ${error.message}`);
    }
  }

  // Check if product is in stock
  isInStock(quantity = 1) {
    return this.stock >= quantity;
  }

  // Get product availability info
  getAvailabilityInfo() {
    return {
      isAvailable: this.is_active && this.stock > 0,
      stock: this.stock,
      isLowStock: this.stock <= 5 && this.stock > 0,
      isOutOfStock: this.stock === 0
    };
  }
}

module.exports = Product;
