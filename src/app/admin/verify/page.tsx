import { Mail } from 'lucide-react';

export default function VerifyRequestPage() {
  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-dark-elevated border border-dark-border rounded-lg p-8 text-center">
        <Mail className="w-16 h-16 text-neon-mint-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-light-text mb-2">Check Your Email</h1>
        <p className="text-light-muted mb-6">
          A sign-in link has been sent to your email address. Click the link to continue.
        </p>
        <p className="text-sm text-light-subtle">
          The link will expire in 24 hours.
        </p>
      </div>
    </div>
  );
}

