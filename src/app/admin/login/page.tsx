import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";
import { Text } from "@/components/ui/text";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: "noindex",
};

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-muted border border-border rounded-lg p-8">
        <Text role="subheading" as="h1" className="mb-2 text-center">
          CozyFresh Admin
        </Text>
        <p className="text-muted-foreground mb-8 text-center">
          Sign in to manage bookings
        </p>

        <LoginForm />
      </div>
    </div>
  );
}
