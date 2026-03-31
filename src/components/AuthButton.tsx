import { useState, useEffect } from 'react';
import { signUp, signIn, signOut, resetPasswordForEmail } from '@/supabase';
import { useBoardStore } from '@/store/useBoardStore';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { getUserDesigns } from '@/services/designService';
import { User as UserIcon, LogOut, FolderOpen, ArrowLeft, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';

export function AuthButton() {
  const { user } = useBoardStore();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="rounded-full bg-black/5 border-black/10 backdrop-blur-xl hover:bg-white"
          title={user ? `Signed in as ${user.email}` : 'Sign in'}
        >
          <UserIcon size={18} />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 translate-x-2 p-0">
        {user ? (
          <LoggedInView user={user} onSignOut={() => setIsOpen(false)} />
        ) : (
          <LoggedOutView onSuccess={() => setIsOpen(false)} />
        )}
      </PopoverContent>
    </Popover>
  );
}

export function SaveAuthButton() {
  const { user } = useBoardStore();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="w-full gap-2 mt-2"
          title={user ? `Signed in as ${user.email}` : 'Sign in'}
        >
          Sign in
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0">
        {user ? (
          <LoggedInView user={user} onSignOut={() => setIsOpen(false)} />
        ) : (
          <LoggedOutView onSuccess={() => setIsOpen(false)} />
        )}
      </PopoverContent>
    </Popover>
  );
}

function LoggedInView({
  user,
  onSignOut,
}: {
  user: User;
  onSignOut: () => void;
}) {
  const navigate = useNavigate();
  const [designCount, setDesignCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDesignCount = async () => {
      try {
        const designs = await getUserDesigns();
        setDesignCount(designs.length);
      } catch (error) {
        console.error('Failed to fetch design count:', error);
        setDesignCount(0);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDesignCount();
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      onSignOut();
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-col items-center gap-2 text-center p-4 border-b border-border">
        <h3 className="font-semibold text-sm">My Account</h3>
        <div className="inline-flex items-center justify-center font-bold rounded-full bg-green-100 border border-green-200 text-green-700 p-1 h-10 w-10">
          {user.email.charAt(0).toUpperCase()}
        </div>
        <p className="text-xs text-muted-foreground break-all">{user.email}</p>
      </div>

      <div className="space-y-2 p-4">
        <Button
          variant="default"
          size="sm"
          className="w-full gap-2"
          onClick={() => navigate('/my-designs')}
        >
          <FolderOpen size={14} />
          View Saved Designs ({isLoading ? '...' : designCount})
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="w-full gap-2"
          onClick={handleSignOut}
        >
          <LogOut size={14} />
          Sign Out
        </Button>
      </div>
    </div>
  );
}

function LoggedOutView({
  onSuccess,
}: {
  onSuccess: () => void;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (mode === 'signup') {
        const { error } = await signUp(email, password);
        if (error) throw error;
        setError(null);
        // Optionally auto-sign in after signup
        const { error: signInError } = await signIn(email, password);
        if (signInError) throw signInError;
      } else if (mode === 'signin') {
        const { error } = await signIn(email, password);
        if (error) throw error;
      } else if (mode === 'reset') {
        const { error } = await resetPasswordForEmail(email);
        if (error) throw error;
        setResetSent(true);
      }

      setEmail('');
      setPassword('');
      setMode('signin');
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  // Show success message for password reset
  if (mode === 'reset' && resetSent) {
    return (
      <div className="space-y-4 p-4">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setMode('signin');
              setResetSent(false);
              setEmail('');
            }}
            className="h-8 w-8 p-0"
          >
            <ArrowLeft size={16} />
          </Button>
          <h3 className="font-semibold text-sm flex-1">Check Your Email</h3>
        </div>

        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <div className="flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
              <Check size={24} className="text-green-600" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-zinc-950">Link sent successfully</p>
            <p className="text-xs text-muted-foreground mt-1">
              We've sent a password reset link to <strong>{email}</strong>
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            Click the link in the email to reset your password. If you don't see it, check your spam folder.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      {mode === 'reset' && (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMode('signin')}
            className="h-8 w-8 p-0"
          >
            <ArrowLeft size={16} />
          </Button>
          <h3 className="font-semibold text-sm flex-1">Reset Password</h3>
        </div>
      )}
      {mode !== 'reset' && (
        <h3 className="font-semibold text-sm">
          {mode === 'signin' ? 'Sign In' : 'Create Account'}
        </h3>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isLoading}
          required
        />

        {mode !== 'reset' && (
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            required
          />
        )}

        {error && (
          <div className="text-xs text-red-600 bg-red-50 p-2 rounded">
            {error}
          </div>
        )}

        <Button
          type="submit"
          disabled={isLoading || !email || (mode !== 'reset' && !password)}
          className="w-full"
          size="sm"
        >
          {isLoading
            ? 'Loading...'
            : mode === 'signin'
              ? 'Sign In'
              : mode === 'signup'
                ? 'Create Account'
                : 'Send Reset Link'}
        </Button>
      </form>

      <div className="text-center text-xs">
        {mode === 'signin' ? (
          <div className="space-y-2">
            <div>
              Don't have an account?{' '}
              <Button
                variant='link'
                size="xs"
                disabled={isLoading}
                onClick={() => setMode('signup')}
                className="-ml-1"
              >
                Sign up
              </Button>
            </div>
            <div>
              <Button
                variant='link'
                size="xs"
                disabled={isLoading}
                onClick={() => setMode('reset')}
                className="-ml-1"
              >
                Forgot password?
              </Button>
            </div>
          </div>
        ) : mode === 'signup' ? (
          <>
            Already have an account?{' '}
            <Button
              variant='link'
              size="xs"
              disabled={isLoading}
              onClick={() => setMode('signin')}
              className="-ml-1"
            >
              Sign in
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}
