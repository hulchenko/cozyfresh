"use client";

import { useActionState } from "react";
import { loginAdmin } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Text } from "@/components/ui/text";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAdmin, {});

  return (
    <>
      {!pending && state.error && (
        <div className="bg-destructive-tint border border-destructive/30 rounded-lg p-3 mb-6">
          <Text role="small" className="text-destructive">
            {state.error}
          </Text>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <Field
          id="username"
          label="Username"
          name="username"
          required
          autoComplete="username"
        />
        <Field
          id="password"
          label="Password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
        />
        <Button type="submit" loading={pending} className="w-full">
          {pending ? "Signing in..." : "Sign In"}
        </Button>
      </form>
    </>
  );
}
