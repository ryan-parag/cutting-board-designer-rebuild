# Supabase Integration Checklist

This checklist ensures all Supabase components are properly integrated.

## ✅ Environment Setup

- [ ] Update `.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- [ ] Verify environment variables are not committed to version control
- [ ] Restart dev server after `.env` changes

## ✅ Database Setup

- [ ] Create Supabase project at https://supabase.com
- [ ] Run SQL setup script (`supabase-setup.sql`) in Supabase SQL Editor
- [ ] Verify `designs` table exists in Supabase Dashboard
- [ ] Verify Row Level Security (RLS) is enabled
- [ ] Check RLS policies are applied correctly

## ✅ Code Implementation

### Files Created/Modified:

- [ ] `src/supabase.ts` - Enhanced with auth helpers
- [ ] `src/services/designService.ts` - Database operations
- [ ] `src/hooks/useAuth.ts` - Auth state management
- [ ] `src/components/AuthButton.tsx` - Login/signup UI (optional but recommended)
- [ ] `src/store/useBoardStore.ts` - Integrated Supabase saves
- [ ] `src/components/MetricsSummary.tsx` - Updated Save Design button

### Configuration Files:

- [ ] `.env` - Added Supabase credentials
- [ ] `SUPABASE_SETUP.md` - Comprehensive setup guide
- [ ] `supabase-setup.sql` - Database schema

## ✅ App Integration

### In your main App component (`src/App.tsx`):

```tsx
import { useAuth } from '@/hooks/useAuth';

export default function App() {
  useAuth();  // ← Add this line
  
  // ... rest of app
}
```

- [ ] Import `useAuth` hook
- [ ] Call `useAuth()` at app root level
- [ ] (Optional) Add `<AuthButton />` to your header/navigation

## ✅ Authentication Setup

- [ ] Enable Email authentication in Supabase
- [ ] (Optional) Enable Google/GitHub OAuth providers
- [ ] Configure email templates if desired
- [ ] Test signup/signin flow

## ✅ Feature Testing

### Test Offline Functionality:

- [ ] Create a board design
- [ ] Click "Save Design"
- [ ] See "Design saved locally" message
- [ ] Browser DevTools > Storage > Local Storage shows `cbdjs-saved-designs`
- [ ] Refresh page - design still loads from localStorage

### Test Authenticated Functionality:

- [ ] Open AuthButton dialog
- [ ] Sign up with test email
- [ ] Successfully logged in (user email displayed)
- [ ] Create a new design
- [ ] Click "Save Design"
- [ ] See "Design saved to your Supabase account" message
- [ ] Check Supabase Dashboard > `designs` table shows new design
- [ ] Refresh page - design still loads from Supabase
- [ ] Sign out and sign back in
- [ ] Previous designs are still accessible

### Test Error Handling:

- [ ] Attempt to save with invalid email
- [ ] See error toast notification
- [ ] Sign in with wrong password
- [ ] See "Invalid login credentials" (or similar)
- [ ] Clear localStorage and try to save without auth
- [ ] Still able to save to localStorage

### Test Unit System Conversion:

- [ ] Switch to metric units
- [ ] Create and save design
- [ ] Verify `unit_system` is "metric" in Supabase
- [ ] Sign out, clear localStorage
- [ ] Sign back in
- [ ] Load design - should remember unit system

## ✅ Optional Enhancements

- [ ] Create a "My Designs" page to load/delete saved designs
- [ ] Add design sharing via unique URL
- [ ] Implement design version history
- [ ] Add design favorites/tagging
- [ ] Export designs as JSON or PDF
- [ ] Create design templates library
- [ ] Add collaborative editing

## ✅ Deployment

- [ ] Set environment variables in your hosting platform
- [ ] No hardcoded credentials in code
- [ ] Test in production deployment
- [ ] Verify CORS settings in Supabase if needed
- [ ] Monitor error logs

## ✅ Documentation

- [ ] Document how users sign up
- [ ] Document how to save and load designs
- [ ] Add help text for unit system conversion
- [ ] Document data privacy/security

## Troubleshooting Checklist

If something isn't working:

### "VITE_* is not defined"
- [ ] Check `.env` file exists in project root
- [ ] Restart dev server: `npm run dev`
- [ ] Verify spelling of env variable names
- [ ] No spaces around `=` in `.env`

### Supabase connection issues
- [ ] Verify `VITE_SUPABASE_URL` is correct (ends with `.supabase.co`)
- [ ] Verify `VITE_SUPABASE_ANON_KEY` is the anon public key (not service role)
- [ ] Check Supabase Dashboard shows project is active
- [ ] Verify network tab in DevTools doesn't show CORS errors

### Designs not saving to Supabase
- [ ] User is logged in (`user` object is not null)
- [ ] Error console shows no database errors
- [ ] Row Level Security policies are correctly set
- [ ] `designs` table exists in Supabase
- [ ] User ID is valid UUID

### Auth not working
- [ ] Email authentication is enabled in Supabase
- [ ] No JavaScript errors in console
- [ ] Email/password meet minimum requirements (8+ chars typically)
- [ ] Check browser cookies/storage for Supabase session

## Support Resources

- Supabase Docs: https://supabase.com/docs
- Supabase Community: https://discord.gg/bnncdYYD68
- GitHub Issues: Check repo issues for known problems
- AI Assistant: Ask for help with specific errors

---

## Notes

- Keep `.env` file with Supabase credentials safe (never commit to git)
- The app works offline - designs save to localStorage even without Supabase
- RLS policies ensure users can only access their own designs
- All timestamps are automatically managed by Supabase triggers
- Design name must be unique per user (prevents accidental overwrites)

