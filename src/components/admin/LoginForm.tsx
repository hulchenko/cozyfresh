"use client";

import { useActionState } from "react";
import { loginAdmin } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAdmin, {});

  return (
    <>
      {!pending && state.error && (
        <div className="bg-destructive-tint border border-destructive/30 rounded-lg p-3 mb-6">
          <p className="text-sm text-destructive">{state.error}</p>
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
    </>
  );
}
