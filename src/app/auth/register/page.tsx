import Link from "next/link";
import { registerUser } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  return (
    <main className="mx-auto grid min-h-[calc(100vh-65px)] max-w-md place-items-center px-4 py-10">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Register</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={registerUser} className="space-y-4">
            <Input name="name" placeholder="Name" required />
            <Input name="email" type="email" placeholder="Email" required />
            <Input name="password" type="password" placeholder="Password" minLength={8} required />
            <Button className="w-full">Create student account</Button>
          </form>
          <p className="mt-4 text-sm text-muted-foreground">
            Already registered? <Link href="/auth/login">Login</Link>.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
