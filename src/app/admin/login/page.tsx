"use client";

import { useActionState } from "react";
import { loginAdmin } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState(loginAdmin, {});

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-muted border border-border rounded-lg p-8">
        <h1 className="text-3xl font-bold text-foreground mb-2 text-center">
          CozyFresh Admin
        </h1>
        <p className="text-muted-foreground mb-8 text-center">
          Sign in to manage bookings
        </p>

        {state.error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-6">
            <p className="text-sm text-red-700">{state.error}</p>
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <div>
            <Label htmlFor="username" className="text-foreground">
              Username
            </Label>
            <Input
              id="username"
              name="username"
              type="text"
              required
              className="mt-1 bg-background border-border text-foreground"
              autoComplete="username"
            />
          </div>

          <div>
            <Label htmlFor="password" className="text-foreground">
              Password
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              className="mt-1 bg-background border-border text-foreground"
              autoComplete="current-password"
            />
          </div>

          <Button
            type="submit"
            disabled={pending}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {pending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
