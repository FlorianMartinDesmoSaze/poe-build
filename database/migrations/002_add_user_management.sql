-- User Management System Migration

-- Create platform_users table for tracking users who interact with the platform
CREATE TABLE IF NOT EXISTS platform_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE,
  username TEXT UNIQUE,
  ip_address TEXT,
  user_agent TEXT,
  first_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_seen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  total_guides INTEGER DEFAULT 0,
  approved_guides INTEGER DEFAULT 0,
  rejected_guides INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'banned')),
  ban_reason TEXT,
  banned_at TIMESTAMP WITH TIME ZONE,
  banned_by UUID REFERENCES admin_users(id),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_activity_log for tracking user actions
CREATE TABLE IF NOT EXISTS user_activity_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES platform_users(id) ON DELETE SET NULL,
  action TEXT NOT NULL, -- create_guide, login, etc.
  resource_type TEXT,
  resource_id TEXT,
  ip_address TEXT,
  user_agent TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Update build_guides to reference platform_users
ALTER TABLE build_guides 
ADD COLUMN IF NOT EXISTS platform_user_id UUID REFERENCES platform_users(id);

-- Function to automatically create or update platform user
CREATE OR REPLACE FUNCTION track_platform_user()
RETURNS TRIGGER AS $$
DECLARE
  user_record platform_users%ROWTYPE;
  user_identifier TEXT;
BEGIN
  -- Extract user identifier from created_by field
  user_identifier := NEW.created_by;
  
  -- Try to find existing user
  SELECT * INTO user_record FROM platform_users 
  WHERE email = user_identifier OR username = user_identifier OR ip_address = user_identifier;
  
  IF FOUND THEN
    -- Update existing user
    UPDATE platform_users SET
      last_seen = NOW(),
      total_guides = total_guides + 1,
      updated_at = NOW()
    WHERE id = user_record.id;
    
    -- Link the guide to the user
    NEW.platform_user_id := user_record.id;
  ELSE
    -- Create new user record
    INSERT INTO platform_users (
      email, username, ip_address, 
      total_guides, last_seen, first_seen
    ) VALUES (
      user_identifier, user_identifier, user_identifier,
      1, NOW(), NOW()
    ) RETURNING * INTO user_record;
    
    -- Link the guide to the new user
    NEW.platform_user_id := user_record.id;
  END IF;
  
  -- Log the activity
  INSERT INTO user_activity_log (
    user_id, action, resource_type, resource_id, 
    ip_address, user_agent, metadata
  ) VALUES (
    user_record.id, 'create_guide', 'guide', NEW.id,
    user_identifier, NULL, json_build_object('guide_name', NEW.name)
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically track users when guides are created
DROP TRIGGER IF EXISTS track_guide_creator ON build_guides;
CREATE TRIGGER track_guide_creator
  BEFORE INSERT ON build_guides
  FOR EACH ROW
  EXECUTE FUNCTION track_platform_user();

-- Function to update guide counts when guide status changes
CREATE OR REPLACE FUNCTION update_guide_counts()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status != NEW.status THEN
    -- Update user's guide counts based on status change
    IF NEW.status = 'approved' AND OLD.status != 'approved' THEN
      UPDATE platform_users SET 
        approved_guides = approved_guides + 1,
        rejected_guides = CASE WHEN OLD.status = 'rejected' THEN rejected_guides - 1 ELSE rejected_guides END
      WHERE id = NEW.platform_user_id;
    ELSIF NEW.status = 'rejected' AND OLD.status != 'rejected' THEN
      UPDATE platform_users SET 
        rejected_guides = rejected_guides + 1,
        approved_guides = CASE WHEN OLD.status = 'approved' THEN approved_guides - 1 ELSE approved_guides END
      WHERE id = NEW.platform_user_id;
    ELSIF OLD.status = 'approved' AND NEW.status != 'approved' THEN
      UPDATE platform_users SET 
        approved_guides = approved_guides - 1
      WHERE id = NEW.platform_user_id;
    ELSIF OLD.status = 'rejected' AND NEW.status != 'rejected' THEN
      UPDATE platform_users SET 
        rejected_guides = rejected_guides - 1
      WHERE id = NEW.platform_user_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update guide counts
DROP TRIGGER IF EXISTS update_user_guide_counts ON build_guides;
CREATE TRIGGER update_user_guide_counts
  AFTER UPDATE ON build_guides
  FOR EACH ROW
  EXECUTE FUNCTION update_guide_counts();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_platform_users_email ON platform_users(email);
CREATE INDEX IF NOT EXISTS idx_platform_users_username ON platform_users(username);
CREATE INDEX IF NOT EXISTS idx_platform_users_status ON platform_users(status);
CREATE INDEX IF NOT EXISTS idx_platform_users_last_seen ON platform_users(last_seen);
CREATE INDEX IF NOT EXISTS idx_user_activity_log_user_id ON user_activity_log(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_log_created_at ON user_activity_log(created_at);
CREATE INDEX IF NOT EXISTS idx_build_guides_platform_user_id ON build_guides(platform_user_id);

-- Function to get user statistics
CREATE OR REPLACE FUNCTION get_user_statistics(user_id UUID)
RETURNS JSONB AS $$
DECLARE
  stats JSONB;
BEGIN
  SELECT json_build_object(
    'total_guides', COALESCE(total_guides, 0),
    'approved_guides', COALESCE(approved_guides, 0),
    'rejected_guides', COALESCE(rejected_guides, 0),
    'approval_rate', CASE 
      WHEN total_guides > 0 THEN ROUND((approved_guides::FLOAT / total_guides::FLOAT) * 100, 2)
      ELSE 0 
    END,
    'last_activity', last_seen,
    'account_age', AGE(NOW(), first_seen),
    'status', status
  ) INTO stats
  FROM platform_users WHERE id = user_id;
  
  RETURN COALESCE(stats, '{}'::jsonb);
END;
$$ LANGUAGE plpgsql;
