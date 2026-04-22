// Simple in-memory rate limiting middleware
// For production, consider using Redis or a dedicated rate limiting service

const rateLimitStore = new Map();

export function createRateLimit(options = {}) {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    max = 100, // Maximum requests per window
    message = 'Too many requests, please try again later.',
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
    keyGenerator = (req) => {
      // Use IP address as the default key
      return req.headers['x-forwarded-for'] || 
             req.connection?.remoteAddress || 
             req.socket?.remoteAddress || 
             'unknown';
    }
  } = options;

  return function rateLimitMiddleware(req, res) {
    const key = keyGenerator(req);
    const now = Date.now();
    
    // Get or create rate limit entry for this key
    let entry = rateLimitStore.get(key);
    
    if (!entry) {
      entry = {
        requests: [],
        resetTime: now + windowMs
      };
      rateLimitStore.set(key, entry);
    }
    
    // Clean up old requests outside the window
    entry.requests = entry.requests.filter(timestamp => timestamp > now - windowMs);
    
    // Check if limit exceeded
    if (entry.requests.length >= max) {
      const resetAfter = Math.ceil((entry.resetTime - now) / 1000);
      
      res.setHeader('Retry-After', resetAfter);
      res.setHeader('X-RateLimit-Limit', max);
      res.setHeader('X-RateLimit-Remaining', 0);
      res.setHeader('X-RateLimit-Reset', entry.resetTime);
      
      return res.status(429).json({
        error: message,
        retryAfter: resetAfter
      });
    }
    
    // Add current request timestamp
    entry.requests.push(now);
    
    // Set rate limit headers
    const remaining = max - entry.requests.length;
    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', remaining);
    res.setHeader('X-RateLimit-Reset', entry.resetTime);
    
    // Clean up expired entries periodically
    if (Math.random() < 0.01) { // 1% chance to clean up
      cleanupExpiredEntries();
    }
  };
}

// Clean up expired rate limit entries
function cleanupExpiredEntries() {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetTime < now) {
      rateLimitStore.delete(key);
    }
  }
}

// Rate limit configurations for different endpoints
export const rateLimits = {
  // General API rate limit
  general: createRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: 'Too many requests, please try again later.'
  }),
  
  // Stricter rate limit for authentication endpoints
  auth: createRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Only 5 login attempts per 15 minutes
    message: 'Too many login attempts, please try again later.'
  }),
  
  // Rate limit for admin endpoints
  admin: createRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 200, // Higher limit for authenticated admins
    message: 'Too many admin requests, please try again later.'
  }),
  
  // Rate limit for guide creation
  createGuide: createRateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // 10 guides per hour
    message: 'Too many guides created, please try again later.'
  }),
  
  // Rate limit for PoB import
  pobImport: createRateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 20, // 20 PoB imports per 5 minutes
    message: 'Too many PoB imports, please try again later.'
  })
};

// Apply rate limiting middleware
export function applyRateLimit(rateLimitType) {
  const rateLimiter = rateLimits[rateLimitType] || rateLimits.general;
  
  return function(req, res, next) {
    const result = rateLimiter(req, res);
    if (result) {
      // Rate limit was triggered, response already sent
      return;
    }
    next();
  };
}
