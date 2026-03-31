# Quick Start: Supabase Setup

## 1. Install Supabase

```bash
npm install @supabase/supabase-js
```

## 2. Create Supabase Project

1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Enter your project details
4. Wait for provisioning to complete

## 3. Get Your Credentials

1. Navigate to your project in [Supabase Dashboard](https://supabase.com/dashboard)
2. Click **Settings** in the left sidebar (⚙️ icon)
3. Click the **API** tab
4. Under "Project API keys" section, copy these values to your `.env` file:
   - **Project URL** (shown as "Your project URL") → `VITE_SUPABASE_URL`
   - **anon public** key (under "Project API keys") → `VITE_SUPABASE_ANON_KEY`

**If the API tab isn't visible:**
- Try looking for "Configuration" in the sidebar
- Select **API** from the Configuration menu
- Or visit the [Supabase Dashboard](https://supabase.com/dashboard) and check their current UI

**Example `.env`:**
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 4. Set Up Database

1. In Supabase, go to **SQL Editor**
2. Click **New Query**
3. Paste the contents of `supabase-setup.sql`
4. Click **Run**

## 5. Enable Authentication

1. Go to **Authentication** > **Providers**
2. Make sure **Email** is enabled
3. (Optional) Enable Google, GitHub, etc.

## 6. Integrate Auth in App

In `src/App.tsx`:

```tsx
import { useAuth } from '@/hooks/useAuth';

export default function App() {
  useAuth();  // ← Add this line
  
  return (
    // ... your app
  );
}
```

## 7. Add Auth UI (Optional)

Add to your header/navigation:

```tsx
import { AuthButton } from '@/components/AuthButton';

export default function Header() {
  return (
    <header>
      {/* ... other header content ... */}
      <AuthButton />
    </header>
  );
}
```

## 8. Test It

1. Create a board design
2. Click "Save Design"
3. **Without logging in:** Should see "Design saved locally"
4. **After signing up:** Should see "Design saved to your Supabase account"
5. Check Supabase Dashboard > `designs` table to verify

## That's It!

Your app now supports:
- ✅ Offline saving (localStorage)
- ✅ Cloud saving (Supabase)
- ✅ User authentication
- ✅ Cross-device sync
- ✅ Secure design storage

## Need Help?

- See `SUPABASE_SETUP.md` for detailed setup
- See `INTEGRATION_CHECKLIST.md` for testing guide
- Check troubleshooting section in guides

