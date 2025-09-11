const { supabase } = require('../../config/supabase');

class Order {
  constructor(orderData) {
    Object.assign(this, orderData);
  }

  // Generate tracking number
  static generateTrackingNumber() {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `TRK${date}${random}`;
  }

  // Create a new order (updated for actual schema)
  static async create(orderData, orderItems = []) {
    try {
      // Add tracking number if not provided
      if (!orderData.tracking_number) {
        orderData.tracking_number = this.generateTrackingNumber();
      }

      // Insert order
      const { data: orderResult, error: orderError } = await supabase
        .from('orders')
        .insert([orderData])
        .select()
        .single();

      if (orderError) throw orderError;

      // Add order items if provided
      if (orderItems && orderItems.length > 0) {
        const itemsWithOrderId = orderItems.map(item => ({
          order_id: orderResult.id,
          product_id: item._id || item.id,
          quantity: item.quantity,
          price: item.price,
          size: item.selectedSize || null,
          color: item.selectedColor || null
        }));

        const { data: itemsResult, error: itemsError } = await supabase
          .from('order_items')
          .insert(itemsWithOrderId)
          .select(`
            *,
            products (
              id,
              name,
              image_url
            )
          `);

        if (itemsError) {
          // Rollback: delete the order
          await supabase.from('orders').delete().eq('id', orderResult.id);
          throw itemsError;
        }

        return new Order({
          ...orderResult,
          order_items: itemsResult
        });
      }

      return new Order(orderResult);
    } catch (error) {
      throw new Error(`Error creating order: ${error.message}`);
    }
  }

  // Find order by ID
  static async findById(id) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          users (
            id,
            name,
            email
          ),
          order_items (
            *,
            products (
              id,
              name,
              image_url,
              price
            )
          )
        `)
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null; // No rows found
        throw error;
      }
      
      return new Order(data);
    } catch (error) {
      throw new Error(`Error finding order: ${error.message}`);
    }
  }

  // Find orders by user ID
  static async findByUserId(userId, page = 1, limit = 10) {
    try {
      const offset = (page - 1) * limit;
      
      const { data, error, count } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            *,
            products (
              id,
              name,
              image_url,
              price
            )
          )
        `, { count: 'exact' })
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        orders: data.map(order => new Order(order)),
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      };
    } catch (error) {
      throw new Error(`Error finding orders by user: ${error.message}`);
    }
  }

  // Find all orders with pagination and filters
  static async findAll(page = 1, limit = 10, filters = {}) {
    try {
      let query = supabase
        .from('orders')
        .select(`
          *,
          users (
            id,
            name,
            email
          ),
          order_items (
            *,
            products (
              id,
              name,
              image_url
            )
          )
        `, { count: 'exact' });

      // Apply filters
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      
      if (filters.payment_status) {
        query = query.eq('payment_status', filters.payment_status);
      }
      
      if (filters.user_id) {
        query = query.eq('user_id', filters.user_id);
      }
      
      if (filters.date_from) {
        query = query.gte('created_at', filters.date_from);
      }
      
      if (filters.date_to) {
        query = query.lte('created_at', filters.date_to);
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
        orders: data.map(order => new Order(order)),
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      };
    } catch (error) {
      throw new Error(`Error finding orders: ${error.message}`);
    }
  }

  // Find order by payment reference
  static async findByReference(reference) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            *,
            products (
              id,
              name,
              image_url
            )
          ),
          users (
            id,
            name,
            email
          )
        `)
        .eq('payment_reference', reference)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null; // Not found
        throw error;
      }

      return new Order(data);
    } catch (error) {
      throw new Error(`Error finding order by reference: ${error.message}`);
    }
  }

  // Find order by tracking number
  static async findByTrackingNumber(trackingNumber) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            *,
            products (
              id,
              name,
              image_url,
              price
            )
          )
        `)
        .eq('tracking_number', trackingNumber)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null; // No rows found
        throw error;
      }
      
      return data;
    } catch (error) {
      throw new Error(`Error finding order by tracking number: ${error.message}`);
    }
  }

  // Update order status
  async updateStatus(status) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', this.id)
        .select()
        .single();

      if (error) throw error;
      
      this.status = data.status;
      this.updated_at = data.updated_at;
      return this;
    } catch (error) {
      throw new Error(`Error updating order status: ${error.message}`);
    }
  }

  // Update payment status
  async updatePaymentStatus(paymentStatus, paymentReference = null) {
    try {
      const updateData = { payment_status: paymentStatus };
      if (paymentReference) {
        updateData.payment_reference = paymentReference;
      }

      const { data, error } = await supabase
        .from('orders')
        .update(updateData)
        .eq('id', this.id)
        .select()
        .single();

      if (error) throw error;
      
      Object.assign(this, data);
      return this;
    } catch (error) {
      throw new Error(`Error updating payment status: ${error.message}`);
    }
  }

  // Add tracking information
  async addTracking(trackingNumber, estimatedDelivery = null) {
    try {
      const updateData = { 
        tracking_number: trackingNumber,
        status: 'shipped'
      };
      
      if (estimatedDelivery) {
        updateData.estimated_delivery = estimatedDelivery;
      }

      const { data, error } = await supabase
        .from('orders')
        .update(updateData)
        .eq('id', this.id)
        .select()
        .single();

      if (error) throw error;
      
      Object.assign(this, data);
      return this;
    } catch (error) {
      throw new Error(`Error adding tracking: ${error.message}`);
    }
  }

  // Mark as delivered
  async markAsDelivered() {
    try {
      const { data, error } = await supabase
        .from('orders')
        .update({ 
          status: 'delivered',
          delivered_at: new Date().toISOString()
        })
        .eq('id', this.id)
        .select()
        .single();

      if (error) throw error;
      
      Object.assign(this, data);
      return this;
    } catch (error) {
      throw new Error(`Error marking order as delivered: ${error.message}`);
    }
  }

  // Cancel order
  async cancel() {
    try {
      // Only allow cancellation if order is pending or processing
      if (!['pending', 'processing'].includes(this.status)) {
        throw new Error('Order cannot be cancelled in current status');
      }

      const { data, error } = await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .eq('id', this.id)
        .select()
        .single();

      if (error) throw error;
      
      this.status = data.status;
      this.updated_at = data.updated_at;
      return this;
    } catch (error) {
      throw new Error(`Error cancelling order: ${error.message}`);
    }
  }

  // Get order summary
  static async getOrderSummary(filters = {}) {
    try {
      let query = supabase
        .from('orders')
        .select('status, total_amount, created_at');

      // Apply date filters
      if (filters.date_from) {
        query = query.gte('created_at', filters.date_from);
      }
      
      if (filters.date_to) {
        query = query.lte('created_at', filters.date_to);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Calculate summary statistics
      const summary = {
        total_orders: data.length,
        total_revenue: data.reduce((sum, order) => sum + parseFloat(order.total_amount), 0),
        status_breakdown: {},
        average_order_value: 0
      };

      // Calculate status breakdown
      data.forEach(order => {
        summary.status_breakdown[order.status] = (summary.status_breakdown[order.status] || 0) + 1;
      });

      // Calculate average order value
      if (summary.total_orders > 0) {
        summary.average_order_value = summary.total_revenue / summary.total_orders;
      }

      return summary;
    } catch (error) {
      throw new Error(`Error getting order summary: ${error.message}`);
    }
  }

  // Calculate order total from items
  calculateTotal() {
    if (!this.order_items || this.order_items.length === 0) return 0;
    
    return this.order_items.reduce((total, item) => {
      return total + (parseFloat(item.price) * item.quantity);
    }, 0);
  }

  // Check if order can be cancelled
  canBeCancelled() {
    return ['pending', 'processing'].includes(this.status);
  }

  // Check if order can be refunded
  canBeRefunded() {
    return ['delivered'].includes(this.status) && this.payment_status === 'completed';
  }

  // Update order by ID (simplified for actual schema)
  static async updateById(orderId, updateData) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .update(updateData)
        .eq('id', orderId)
        .select(`
          *,
          order_items (
            *,
            products (
              id,
              name,
              image_url
            )
          ),
          users (
            id,
            name,
            email
          )
        `)
        .single();

      if (error) throw error;
      return new Order(data);
    } catch (error) {
      throw new Error(`Error updating order: ${error.message}`);
    }
  }

  // Alias method for compatibility with controller
  static async findByUser(userId, page = 1, limit = 10) {
    return this.findByUserId(userId, page, limit);
  }

  // Update payment status
  static async updatePaymentStatus(orderId, paymentData) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .update(paymentData)
        .eq('id', orderId)
        .select()
        .single();

      if (error) throw error;
      return new Order(data);
    } catch (error) {
      throw new Error(`Error updating payment status: ${error.message}`);
    }
  }

  // Update delivery status
  static async updateDeliveryStatus(orderId, deliveryData) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .update(deliveryData)
        .eq('id', orderId)
        .select()
        .single();

      if (error) throw error;
      return new Order(data);
    } catch (error) {
      throw new Error(`Error updating delivery status: ${error.message}`);
    }
  }
}

module.exports = Order;
