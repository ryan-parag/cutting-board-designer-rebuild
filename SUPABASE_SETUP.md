# Supabase Setup Guide for Cutting Board Designer

This guide walks you through setting up Supabase for persistent design storage with user authentication.

## Prerequisites

- A [Supabase account](https://supabase.com) (free tier is sufficient)
- Your Supabase project created and initialized

## Step 1: Set Your Environment Variables

Update your `.env` file with your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

**How to find these:**
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Click **Settings** in the left sidebar (⚙️ icon)
4. Click the **API** tab
5. Under "Project API keys" section, copy:
   - **Project URL** (shown as "Your project URL") → `VITE_SUPABASE_URL`
   - **anon public** key (under "Project API keys") → `VITE_SUPABASE_ANON_KEY`

**If you can't find the API tab:**
- Look for "Configuration" in the sidebar instead of "Settings"
- Then select **API** from there
- Or check the [Supabase API Docs](https://supabase.com/docs/guides/api/rest/authentication) for latest location

## Step 2: Set Up the Database Tables

1. In Supabase Dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy the contents of `supabase-setup.sql` into the editor
4. Click **Run**

This creates:
- `designs` table with columns for design data, metadata, and timestamps
- Row Level Security policies so users can only access their own designs
- Automatic `updated_at` timestamp management

## Step 3: Enable Authentication

1. Go to **Authentication** > **Providers**
2. Enable **Email** (required for email/password auth)
3. Optional: Enable **Google**, **GitHub**, or other providers
4. Go to **Email Templates** and customize if desired

## Step 4: Update Your App Code

### Initialize Auth Hook

In your main App component (`src/App.tsx`), add the auth hook:

```tsx
import { useAuth } from '@/hooks/useAuth';

const App = () => {
  useAuth(); // Initialize authentication
  
  return (
    // ... rest of your app
  );
};
```

## Step 5: Test the Integration

1. **Test Design Saving Without Auth:**
   - Create a board design
   - Click "Save Design"
   - You should see "Design saved locally" message
   - Check browser DevTools > Storage > Local Storage for `cbdjs-saved-designs`

2. **Test With Authentication:**
   - Create an auth component or use [Supabase Auth UI](https://supabase.com/docs/guides/auth/auth-helper-libraries/auth-ui)
   - Sign up and log in
   - Create and save a design
   - You should see "Design saved to your Supabase account" message
   - Refresh the page - your design data persists
   - The design appears in Supabase Dashboard > `designs` table

## Architecture Overview

### Data Flow

```
User Action (Save Design)
    ↓
MetricsSummary Component (handleSaveDesign)
    ↓
useBoardStore.saveDesign()
    ↓
1. Save to localStorage (offline-first)
2. If user is logged in → saveDesignToSupabase()
    ↓
Database: designs table
```

### Files Structure

```
src/
├── services/
│   └── designService.ts        # Database operations (save, load, delete)
├── hooks/
│   └── useAuth.ts              # Authentication state management
├── store/
│   └── useBoardStore.ts        # Zustand store with Supabase integration
├── supabase.ts                 # Supabase client and auth helpers
└── components/
    └── MetricsSummary.tsx      # UI for saving designs
```

## API Functions

### `designService.ts`

```typescript
// Save a design for authenticated user
await saveDesignToSupabase(name, config, metrics, unitSystem);

// Get all designs for current user
const designs = await getUserDesigns();

// Get specific design
const design = await getDesignById(designId);

// Delete a design
await deleteDesign(designId);

// Rename a design
await renameDesign(designId, newName);
```

### `supabase.ts`

```typescript
// Auth functions
await signUp(email, password);
await signIn(email, password);
await signOut();
const user = await getCurrentUser();
const session = await getSession();
onAuthStateChange(callback);   // Listen for auth changes
```

## Error Handling

The app implements graceful error handling:

- **Offline failures:** Designs are saved to localStorage even if Supabase is unavailable
- **Auth errors:** Non-authenticated users see appropriate messaging
- **Server errors:** User receives toast notifications with error details
- **Database constraints:** Duplicate design names per user are handled

## Security

- **Row Level Security (RLS)** ensures users can only access their own designs
- **Authentication required** for Supabase saves
- **Unique constraints** prevent duplicate design names per user
- **No sensitive data** stored (only design config and metrics)

## Troubleshooting

### "VITE_SUPABASE_URL not defined"
- Check your `.env` file has the correct keys
- Restart your dev server after updating `.env`

### "User must be logged in to save designs"
- This is expected if user is not authenticated
- Designs still save to localStorage
- Create an auth UI component to let users sign in

### Designs not appearing in Supabase Dashboard
- Check the `designs` table exists (run SQL setup if needed)
- Verify user is authenticated (`user` is not null in store)
- Check browser console for errors
- Verify RLS policies allow SELECT access

### Performance Issues
- Designs with large strip arrays may be slow to save
- Consider pagination if loading many designs
- Add caching layer if needed

## Next Steps

1. **Create an Auth UI:**
   - Email/password form
   - Sign up & sign in pages
   - Account management

2. **Create a Designs Gallery:**
   - Load user's saved designs
   - Delete/rename designs
   - Quick-load a saved design

3. **Add Features:**
   - Design sharing via URL
   - Design version history
   - Design favorites/tags
   - Bulk export

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Zustand Documentation](https://github.com/pmndrs/zustand)
- [Supabase SQL Reference](https://supabase.com/docs/guides/database/sql)
