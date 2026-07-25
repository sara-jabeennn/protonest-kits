import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Card, CardContent } from "@/components/ui/card";
import { LoginForm } from "@/components/store/login-form";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Log In" };

type Props = { searchParams: Promise<{ redirectTo?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const user = await getSession();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/account");

  const { redirectTo } = await searchParams;

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-14">
      <Card className="w-full max-w-md">
        <CardContent>
          <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
          <p className="mt-1 text-sm text-muted">Log in to your ProtoNest Kits account.</p>
          <div className="mt-6">
            <LoginForm redirectTo={redirectTo} />
          </div>
        </CardContent>
      </Card>
    </Container>
  );
}
