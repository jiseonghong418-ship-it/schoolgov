import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  return (
    <main className="mx-auto grid min-h-[calc(100vh-65px)] max-w-md place-items-center px-4 py-10">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Login</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Suspense>
            <LoginForm />
          </Suspense>
          <p className="text-sm text-muted-foreground">
            New to SchoolGov? <Link href="/auth/register">Create an account</Link>.
          </p>
          <p className="text-xs text-muted-foreground">
            Demo password for seeded accounts: password123
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
