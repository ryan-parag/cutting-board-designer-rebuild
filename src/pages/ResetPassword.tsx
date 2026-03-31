import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, AlertCircle, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ResetPassword() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isValidToken, setIsValidToken] = useState(false);
  const [tokenCheckLoading, setTokenCheckLoading] = useState(true);

  // Verify the reset token on mount
  useEffect(() => {
    const verifyToken = async () => {
      try {
        // Check if the user has a valid session from the reset link
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError || !session) {
          setError('Invalid or expired reset link. Please request a new one.');
          setIsValidToken(false);
        } else {
          // Check if this is a recovery session
          if (session.user.recovery_sent_at) {
            setIsValidToken(true);
          } else {
            // Session exists but might not be recovery type
            // Still allow password change as long as user is logged in
            setIsValidToken(true);
          }
        }
      } catch (err) {
        console.error('Token verification error:', err);
        setError('Failed to verify reset link.');
        setIsValidToken(false);
      } finally {
        setTokenCheckLoading(false);
      }
    };

    verifyToken();
  }, []);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      // Update the user's password
      const { error: updateError } = await supabase.auth.updateUser({
        password: password,
      });

      if (updateError) {
        throw updateError;
      }

      setSuccess(true);
      setPassword('');
      setConfirmPassword('');

      toast({
        title: 'Password reset successful',
        description: 'Your password has been updated. Redirecting to home...',
      });

      // Sign out and redirect to home after 2 seconds
      setTimeout(async () => {
        await supabase.auth.signOut();
        navigate('/');
      }, 2000);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to reset password';
      setError(message);
      console.error('Password reset error:', err);

      toast({
        title: 'Reset failed',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading state while checking token
  if (tokenCheckLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white to-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center space-y-4">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-950" />
            <p className="text-muted-foreground">Verifying reset link...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show error if token is invalid
  if (!isValidToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white to-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-lg border border-border p-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
              <AlertCircle size={24} className="text-red-600" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-zinc-950">Invalid Reset Link</h1>
              <p className="text-sm text-muted-foreground mt-2">
                {error || 'The password reset link has expired or is invalid. Please request a new one.'}
              </p>
            </div>
            <Button onClick={() => navigate('/')} className="w-full">
              Return to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show success message
  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white to-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-lg border border-border p-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
              <Check size={24} className="text-green-600" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-zinc-950">Password Reset Successful</h1>
              <p className="text-sm text-muted-foreground mt-2">
                Your password has been updated successfully. You'll be redirected to the home page shortly.
              </p>
            </div>
            <Button onClick={() => navigate('/')} variant="outline" className="w-full">
              Go to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show reset form
  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg border border-border shadow-sm">
        {/* Header */}
        <div className="flex items-center gap-3 p-6 border-b border-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/')}
            className="h-8 w-8 p-0 -ml-2"
          >
            <ArrowLeft size={16} />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-semibold text-zinc-950">Reset Password</h1>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <p className="text-sm text-muted-foreground">
            Enter a new password for your account.
          </p>

          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-950">New Password</label>
              <Input
                type="password"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
                minLength={6}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                At least 6 characters
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-950">Confirm Password</label>
              <Input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isLoading}
                required
                minLength={6}
                className="w-full"
              />
            </div>

            {error && (
              <div className="flex gap-2 p-3 rounded-lg bg-red-50 border border-red-200">
                <AlertCircle size={16} className="text-red-600 mt-0.5 flex-shrink-0" />
                <span className="text-xs text-red-700">{error}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading || !password || !confirmPassword}
              className="w-full"
            >
              {isLoading ? 'Resetting...' : 'Reset Password'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
