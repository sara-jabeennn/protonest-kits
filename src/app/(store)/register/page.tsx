import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { RegisterForm } from "@/components/store/register-form";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Create Account" };

export default async function RegisterPage() {
  const user = await getSession();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/account");

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-14">
      <Card className="w-full max-w-md">
        <CardContent>
          <h1 className="text-2xl font-bold text-foreground">Create your account</h1>
          <p className="mt-1 text-sm text-muted">Join ProtoNest Kits to start building.</p>
          <div className="mt-6">
            <RegisterForm />
          </div>
        </CardContent>
      </Card>
    </Container>
  );
}
