const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { startOfDay, endOfDay, subDays, subMonths, subYears } = require('date-fns');

// Get date range based on timeRange parameter
const getDateRange = (timeRange) => {
  const now = new Date();
  switch (timeRange) {
    case 'week':
      return {
        start: subDays(now, 7),
        end: now
      };
    case 'month':
      return {
        start: subMonths(now, 1),
        end: now
      };
    case 'year':
      return {
        start: subYears(now, 1),
        end: now
      };
    default:
      return {
        start: subDays(now, 7),
        end: now
      };
  }
};

// Get overall analytics
const getAnalytics = async (req, res) => {
  try {
    const { timeRange } = req.query;
    const { start, end } = getDateRange(timeRange);

    // Get sales data
    const sales = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          isPaid: true
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          amount: { $sum: '$totalPrice' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    // Get top products
    const products = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          isPaid: true
        }
      },
      {
        $unwind: '$orderItems'
      },
      {
        $group: {
          _id: '$orderItems.product',
          name: { $first: '$orderItems.name' },
          sales: { $sum: '$orderItems.quantity' }
        }
      },
      {
        $sort: { sales: -1 }
      },
      {
        $limit: 10
      }
    ]);

    // Get customer distribution
    const users = await User.aggregate([
      {
        $group: {
          _id: '$role',
          value: { $sum: 1 }
        }
      }
    ]);

    // Calculate total revenue
    const revenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          isPaid: true
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalPrice' }
        }
      }
    ]);

    // Get total orders
    const orders = await Order.countDocuments({
      createdAt: { $gte: start, $lte: end },
      isPaid: true
    });

    // Get new customers
    const customers = await User.countDocuments({
      createdAt: { $gte: start, $lte: end },
      role: 'buyer'
    });

    // Get recent activity
    const recentActivity = await Order.find({
      createdAt: { $gte: start, $lte: end }
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('user', 'name');

    res.json({
      sales: sales.map(s => ({
        date: s._id,
        amount: s.amount
      })),
      products: products.map(p => ({
        name: p.name,
        sales: p.sales
      })),
      users: users.map(u => ({
        name: u._id,
        value: u.value
      })),
      revenue: revenue[0]?.total || 0,
      orders,
      customers,
      recentActivity: recentActivity.map(activity => ({
        time: activity.createdAt,
        description: `Order #${activity._id} by ${activity.user.name}`
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get sales analytics
const getSalesAnalytics = async (req, res) => {
  try {
    const { timeRange } = req.query;
    const { start, end } = getDateRange(timeRange);

    const sales = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          isPaid: true
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          amount: { $sum: '$totalPrice' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get product performance
const getProductPerformance = async (req, res) => {
  try {
    const { timeRange } = req.query;
    const { start, end } = getDateRange(timeRange);

    const products = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          isPaid: true
        }
      },
      {
        $unwind: '$orderItems'
      },
      {
        $group: {
          _id: '$orderItems.product',
          name: { $first: '$orderItems.name' },
          sales: { $sum: '$orderItems.quantity' },
          revenue: { $sum: { $multiply: ['$orderItems.price', '$orderItems.quantity'] } }
        }
      },
      {
        $sort: { revenue: -1 }
      }
    ]);

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get customer analytics
const getCustomerAnalytics = async (req, res) => {
  try {
    const { timeRange } = req.query;
    const { start, end } = getDateRange(timeRange);

    const customers = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: start, $lte: end },
          isPaid: true
        }
      },
      {
        $group: {
          _id: '$user',
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$totalPrice' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails'
        }
      },
      {
        $unwind: '$userDetails'
      },
      {
        $project: {
          name: '$userDetails.name',
          email: '$userDetails.email',
          totalOrders: 1,
          totalSpent: 1
        }
      }
    ]);

    res.json(customers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get inventory analytics
const getInventoryAnalytics = async (req, res) => {
  try {
    const inventory = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          totalProducts: { $sum: 1 },
          totalStock: { $sum: '$countInStock' },
          lowStock: {
            $sum: {
              $cond: [{ $lte: ['$countInStock', 10] }, 1, 0]
            }
          }
        }
      }
    ]);

    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Export analytics data
const exportAnalyticsData = async (req, res) => {
  try {
    const { type, timeRange } = req.query;
    const { start, end } = getDateRange(timeRange);

    let data;
    switch (type) {
      case 'sales':
        data = await Order.find({
          createdAt: { $gte: start, $lte: end },
          isPaid: true
        }).populate('user', 'name email');
        break;
      case 'products':
        data = await Product.find();
        break;
      case 'customers':
        data = await User.find({ role: 'buyer' });
        break;
      default:
        throw new Error('Invalid export type');
    }

    // Return JSON data instead of Excel for now
    res.json({
      type,
      timeRange,
      data: data.slice(0, 100) // Limit to first 100 records
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAnalytics,
  getSalesAnalytics,
  getProductPerformance,
  getCustomerAnalytics,
  getInventoryAnalytics,
  exportAnalyticsData
}; 