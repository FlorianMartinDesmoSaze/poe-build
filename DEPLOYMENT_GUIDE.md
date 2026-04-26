# Admin System Deployment Guide

## Current Status

- **Git Repository**: Initialized on branch `feature/admin-back-office`
- **Database**: NOT yet updated (needs manual SQL execution)
- **Vercel**: NOT yet deployed (local changes only)
- **Environment**: Needs production configuration

## Step-by-Step Deployment Plan

### Step 1: Database Setup (CRITICAL - Must Do First)

**You MUST run these SQL migrations in Supabase before deploying:**

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Run this migration first:
   ```sql
   -- Copy contents of: database/migrations/001_create_admin_tables.sql
   ```
4. Then run this second migration:
   ```sql
   -- Copy contents of: database/migrations/002_add_user_management.sql
   ```

**What these migrations do:**
- Create admin users table with roles
- Create audit logging system
- Add user tracking capabilities
- Update build_guides with approval workflow

### Step 2: Environment Variables Setup

**Create/update your `.env.local` file:**

```env
# Admin System (REQUIRED)
JWT_SECRET=your-super-secret-jwt-key-change-in-production-make-it-long-and-random
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_supabase_service_key

# Public Supabase (already existing)
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Important:**
- Use the **SERVICE KEY** for admin operations, not the anon key
- Generate a strong JWT secret (32+ characters)
- Never commit `.env.local` to Git

### Step 3: Git Repository Setup

**Repository is already set up:**
- Initialized with Git
- Created branch `feature/admin-back-office`
- Initial commit completed

**Next steps:**
1. Push to GitHub (if you want remote backup):
   ```bash
   git remote add origin https://github.com/yourusername/poe-builds.git
   git push -u origin feature/admin-back-office
   ```

### Step 4: Vercel Deployment

**Option A: Deploy from Git (Recommended)**
1. Connect your GitHub repository to Vercel
2. Select the `feature/admin-back-office` branch
3. Configure environment variables in Vercel dashboard
4. Deploy

**Option B: Deploy from CLI**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Step 5: Production Configuration

**In Vercel Dashboard, set these Environment Variables:**
```
JWT_SECRET=your-very-strong-random-secret-key-here
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-production-service-key
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-production-anon-key
```

### Step 6: Testing & Validation

**After deployment:**

1. **Test Admin Login:**
   - Go to `https://your-domain.vercel.app/admin/login`
   - Login with: `admin@desmosaze.com` / `admin123`
   - **IMPORTANT**: Change password immediately

2. **Test Guide Creation:**
   - Create a test guide as a regular user
   - Check it appears in admin moderation queue
   - Approve/reject the guide

3. **Test User Management:**
   - View the automatically created user profile
   - Test ban/suspend functionality

## Safety & Rollback Plan

### **Branch Strategy**
- `main` branch: Current stable version
- `feature/admin-back-office`: Admin system changes
- **Merge to main only after testing**

### **Rollback Options**
1. **Git Rollback**: Switch back to `main` branch
2. **Database Rollback**: Keep backup of pre-migration database
3. **Vercel Rollback**: Deploy previous version

### **Pre-deployment Checklist**
- [ ] Database migrations tested in development
- [ ] Environment variables configured
- [ ] Admin login working locally
- [ ] Guide moderation workflow tested
- [ ] User management features tested
- [ ] Rate limiting working
- [ ] Security headers verified

## Post-Deployment Tasks

### **Immediate (Day 1)**
- [ ] Change default admin password
- [ ] Verify all admin routes work
- [ ] Test guide approval workflow
- [ ] Check audit logging is working

### **Week 1**
- [ ] Monitor for any security issues
- [ ] Check rate limiting effectiveness
- [ ] Verify user tracking is working
- [ ] Test analytics dashboard

### **Month 1**
- [ ] Review audit logs for suspicious activity
- [ ] Monitor platform growth metrics
- [ ] Consider additional security measures
- [ ] Plan feature enhancements

## Troubleshooting

### **Common Issues**

**"Admin login fails"**
- Check environment variables in Vercel
- Verify JWT_SECRET is set
- Check Supabase connection

**"Guides not appearing in admin"**
- Verify database migrations ran
- Check build_guides table has status column
- Verify user tracking is working

**"Rate limiting too strict"**
- Adjust rate limit values in middleware
- Check IP address headers
- Monitor rate limit logs

### **Debug Mode**
Add to environment variables:
```env
DEBUG=poe-builds:*
```

## Security Notes

### **Production Security**
- [ ] Change default admin password
- [ ] Use strong JWT secret
- [ ] Enable HTTPS (automatic with Vercel)
- [ ] Monitor failed login attempts
- [ ] Regularly review audit logs

### **Access Control**
- [ ] Limit admin access to trusted IPs
- [ ] Use 2FA for admin accounts (future enhancement)
- [ ] Regular security audits
- [ ] Backup database regularly

## Support

If you encounter issues:
1. Check Vercel deployment logs
2. Verify Supabase database schema
3. Review environment variables
4. Check browser console for errors
5. Review this guide for missed steps

---

**Ready to deploy!** Follow these steps in order for a smooth deployment.
