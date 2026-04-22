# Admin Back Office Setup Guide

This guide will help you set up the admin back office system for your PoE builds platform.

## Overview

The admin system provides:
- **Secure Authentication**: JWT-based login with session management
- **Content Moderation**: Approve/reject user-submitted build guides
- **User Management**: View and manage platform users
- **Audit Logging**: Track all admin actions
- **Role-Based Access Control**: Different permission levels (moderator, admin, super_admin)

## Setup Instructions

### 1. Database Setup

Run the migration script in your Supabase SQL editor:

```sql
-- Copy the contents of: database/migrations/001_create_admin_tables.sql
-- And run it in your Supabase SQL editor
```

### 2. Environment Variables

Create/update your `.env.local` file with the admin configuration:

```env
# Admin System
JWT_SECRET=your-super-secret-jwt-key-change-in-production-make-it-long-and-random
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_supabase_service_key

# Public Supabase (already in your .env.local)
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Important**: Use the `SUPABASE_SERVICE_KEY` for admin operations, not the anon key.

### 3. Default Admin Account

The migration creates a default admin account:
- **Email**: `admin@desmosaze.com`
- **Password**: `admin123`

**IMPORTANT**: Change this password immediately after first login!

### 4. Access the Admin Panel

1. Start your development server: `npm run dev`
2. Navigate to: `http://localhost:5173/admin/login`
3. Login with the default credentials
4. You'll be redirected to the admin dashboard

## Admin Routes

- `/admin/login` - Admin login page
- `/admin/dashboard` - Main admin dashboard with statistics
- `/admin/guides` - Guide management (approve/reject/delete)
- `/admin/users` - User management (coming soon)
- `/admin/analytics` - Analytics and reports (coming soon)
- `/admin/settings` - Admin settings (coming soon)

## Role Permissions

### Super Admin
- All permissions
- Can manage other admin users
- Can change system settings

### Admin
- Manage guides (approve/reject/delete)
- View analytics
- Manage users (ban/unban)
- View audit logs

### Moderator
- Manage guides (approve/reject only)
- View basic statistics
- Cannot delete guides or users

## Security Features

### Authentication
- JWT tokens with 24-hour expiration
- Secure HTTP-only cookies
- Automatic logout on session expiry
- Password hashing with bcrypt

### API Security
- Rate limiting on all admin endpoints
- CORS restrictions
- Input validation and sanitization
- SQL injection prevention (handled by Supabase)

### Audit Logging
All admin actions are logged with:
- Admin ID who performed the action
- Action type and resource affected
- Timestamp
- IP address
- Before/after values for changes

## Content Moderation Flow

1. **User submits guide** -> Status: `pending`
2. **Admin reviews** -> Can `approve`, `reject`, or `delete`
3. **Approved guides** -> Visible to public users
4. **Rejected guides** -> Hidden from public, can be re-approved

## API Endpoints

### Authentication
- `POST /api/admin-login` - Login
- `POST /api/admin-logout` - Logout
- `GET /api/admin/verify-auth` - Verify session

### Guide Management
- `GET /api/admin/guides` - List guides with filtering
- `POST /api/admin/guides/[id]/approve` - Approve guide
- `POST /api/admin/guides/[id]/reject` - Reject guide
- `DELETE /api/admin/guides/[id]` - Delete guide

### Statistics
- `GET /api/admin/stats` - Dashboard statistics

## Production Deployment

### Security Checklist

- [ ] Change default admin password
- [ ] Use a strong JWT secret (minimum 32 characters)
- [ ] Enable HTTPS on your domain
- [ ] Set up IP whitelisting for admin access (optional)
- [ ] Configure rate limiting
- [ ] Set up monitoring for failed login attempts

### Environment Variables for Production

```env
# Strong JWT secret (generate with: openssl rand -base64 32)
JWT_SECRET=your-very-strong-random-secret-key-here

# Supabase production credentials
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-production-service-key

# Rate limiting
RATE_LIMIT_WINDOW=15m
RATE_LIMIT_MAX=100
ADMIN_SESSION_DURATION=24h
```

## Troubleshooting

### Login Issues
- Check that environment variables are set correctly
- Verify the admin user exists in the database
- Check browser console for error messages

### Database Issues
- Ensure the migration ran successfully
- Check that the `build_guides` table has the new columns
- Verify Supabase service key permissions

### Permission Issues
- Check the admin user's role in the database
- Ensure the user is marked as `is_active = true`
- Verify JWT token is not expired

## Development Notes

### Adding New Admin Features

1. Create the API endpoint in `api/admin/`
2. Use the `withAdminAuth` middleware for protection
3. Add the frontend page in `src/pages/admin/`
4. Update the admin dashboard if needed
5. Add audit logging for new actions

### Database Schema Changes

1. Create a new migration file
2. Update the TypeScript types if using
3. Test with development data
4. Deploy migration to production

## Support

If you encounter issues:
1. Check the browser console for JavaScript errors
2. Check the server logs for API errors
3. Verify all environment variables are set
4. Ensure the database migration ran successfully

## Next Steps

The admin system foundation is complete. Future enhancements include:
- User management interface
- Advanced analytics dashboard
- Email notifications for pending guides
- Bulk operations on guides
- Admin activity reports
- IP whitelisting configuration
