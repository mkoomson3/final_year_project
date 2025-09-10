const sharp = require('sharp');
const redis = require('redis');
const { promisify } = require('util');

// Redis client setup
const redisClient = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379
});

// Promisify Redis commands
const getAsync = promisify(redisClient.get).bind(redisClient);
const setAsync = promisify(redisClient.set).bind(redisClient);

// Image optimization
const optimizeImage = async (buffer, options = {}) => {
  const {
    width = 800,
    height = 800,
    quality = 80,
    format = 'webp'
  } = options;

  return sharp(buffer)
    .resize(width, height, {
      fit: 'inside',
      withoutEnlargement: true
    })
    .toFormat(format, { quality })
    .toBuffer();
};

// Cache middleware
const cacheMiddleware = (duration) => {
  return async (req, res, next) => {
    if (req.method !== 'GET') {
      return next();
    }

    const key = `cache:${req.originalUrl}`;
    const cachedResponse = await getAsync(key);

    if (cachedResponse) {
      return res.json(JSON.parse(cachedResponse));
    }

    res.sendResponse = res.json;
    res.json = (body) => {
      setAsync(key, JSON.stringify(body), 'EX', duration);
      res.sendResponse(body);
    };
    next();
  };
};

// Pagination helper
const paginateResults = (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  return {
    skip,
    limit,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit)
    }
  };
};

// Lazy loading helper for images
const lazyLoadImage = (src, alt, className = '') => {
  return `
    <img 
      src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
      data-src="${src}"
      alt="${alt}"
      class="lazy ${className}"
      loading="lazy"
    />
  `;
};

// Cache invalidation
const invalidateCache = async (pattern) => {
  const keys = await promisify(redisClient.keys).bind(redisClient)(pattern);
  if (keys.length > 0) {
    await promisify(redisClient.del).bind(redisClient)(keys);
  }
};

// Response compression
const compressResponse = (req, res, next) => {
  res.setHeader('Content-Encoding', 'gzip');
  next();
};

// Database query optimization
const optimizeQuery = (query) => {
  return query
    .select('-__v') // Exclude version key
    .lean() // Convert to plain JavaScript objects
    .cache(60); // Cache for 60 seconds
};

module.exports = {
  optimizeImage,
  cacheMiddleware,
  paginateResults,
  lazyLoadImage,
  invalidateCache,
  compressResponse,
  optimizeQuery
}; 