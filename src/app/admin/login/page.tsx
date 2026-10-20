import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: "noindex",
};

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-muted border border-border rounded-lg p-8">
        <h1 className="text-3xl font-bold text-foreground mb-2 text-center">
          CozyFresh Admin
        </h1>
        <p className="text-muted-foreground mb-8 text-center">
          Sign in to manage bookings
        </p>

        <LoginForm />
      </div>
    </div>
  );
}
