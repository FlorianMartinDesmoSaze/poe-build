// Security middleware for API endpoints

export function validateInput(req, res, next) {
  // Basic input validation
  if (req.body && typeof req.body === 'object') {
    // Check for potential XSS in string fields
    const sanitizeString = (str) => {
      if (typeof str !== 'string') return str;
      return str
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=/gi, '');
    };

    // Recursively sanitize object
    const sanitizeObject = (obj) => {
      if (Array.isArray(obj)) {
        return obj.map(sanitizeObject);
      }
      if (obj && typeof obj === 'object') {
        const sanitized = {};
        for (const [key, value] of Object.entries(obj)) {
          sanitized[key] = sanitizeObject(value);
        }
        return sanitized;
      }
      return sanitizeString(obj);
    };

    req.body = sanitizeObject(req.body);
  }

  next();
}

export function setSecurityHeaders(req, res, next) {
  // Set security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  
  // For admin endpoints, add additional security
  if (req.url.includes('/admin')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
  }

  next();
}

export function validateContentType(req, res, next) {
  // Validate Content-Type for POST/PUT requests
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const contentType = req.headers['content-type'];
    
    if (!contentType || !contentType.includes('application/json')) {
      return res.status(400).json({ 
        error: 'Invalid Content-Type. Expected application/json' 
      });
    }
  }

  next();
}

export function logSecurityEvents(req, res, next) {
  const originalSend = res.send;
  
  res.send = function(data) {
    // Log security events
    if (res.statusCode >= 400) {
      const logData = {
        timestamp: new Date().toISOString(),
        method: req.method,
        url: req.url,
        statusCode: res.statusCode,
        ip: req.headers['x-forwarded-for'] || req.connection?.remoteAddress,
        userAgent: req.headers['user-agent'],
        referer: req.headers['referer']
      };

      // Log to console (in production, this would go to a logging service)
      console.log('Security Event:', JSON.stringify(logData));
    }

    originalSend.call(this, data);
  };

  next();
}

export function validateAdminAccess(req, res, next) {
  // Additional validation for admin endpoints
  if (req.url.includes('/admin')) {
    // Check for suspicious patterns
    const suspiciousPatterns = [
      /\.\./,  // Directory traversal
      /<script/i,  // XSS attempt
      /javascript:/i,  // JavaScript protocol
      /union.*select/i,  // SQL injection attempt
      /drop.*table/i,  // SQL injection attempt
    ];

    const checkString = (str) => {
      if (typeof str !== 'string') return false;
      return suspiciousPatterns.some(pattern => pattern.test(str));
    };

    // Check URL, query parameters, and body
    const urlCheck = checkString(req.url);
    const queryCheck = Object.values(req.query || {}).some(checkString);
    const bodyCheck = req.body && checkString(JSON.stringify(req.body));

    if (urlCheck || queryCheck || bodyCheck) {
      // Log security violation
      console.warn('Security violation detected:', {
        ip: req.headers['x-forwarded-for'] || req.connection?.remoteAddress,
        url: req.url,
        method: req.method,
        userAgent: req.headers['user-agent']
      });

      return res.status(403).json({ 
        error: 'Forbidden: Suspicious activity detected' 
      });
    }
  }

  next();
}

// Combined security middleware
export function applySecurity(req, res, next) {
  validateContentType(req, res, () => {
    validateInput(req, res, () => {
      validateAdminAccess(req, res, () => {
        setSecurityHeaders(req, res, () => {
          logSecurityEvents(req, res, next);
        });
      });
    });
  });
}
