"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Guitar } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

export default function LoginPage() {
  const { user, loading, configured, signIn, signUp } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/chords");
  }, [user, loading, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      if (mode === "in") await signIn(email, password);
      else await signUp(email, password);
      router.replace("/chords");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Something went wrong";
      setErr(msg.replace("Firebase:", "").trim());
    } finally {
      setBusy(false);
    }
  }

  const Logo = (
    <div className="mb-6 flex items-center gap-2">
      <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Guitar className="size-5" />
      </span>
      <span className="text-xl font-bold tracking-tight">Fretwork</span>
    </div>
  );

  if (!configured) {
    return (
      <div className="grid min-h-screen place-items-center p-4">
        <Card className="w-full max-w-sm">
          {Logo}
          <p className="text-sm text-muted-foreground">
            Firebase isn&apos;t configured yet. Add your Firebase keys to a{" "}
            <code className="rounded bg-muted px-1">.env.local</code> file (see{" "}
            <code className="rounded bg-muted px-1">.env.example</code> and the
            README), then restart.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <Card className="w-full max-w-sm">
        {Logo}
        <form onSubmit={submit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "in" ? "current-password" : "new-password"}
              minLength={6}
              required
            />
          </div>
          {err && <p className="text-sm text-destructive">{err}</p>}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "…" : mode === "in" ? "Sign in" : "Create account"}
          </Button>
        </form>
        <p className="mt-4 text-sm text-muted-foreground">
          {mode === "in" ? "No account yet? " : "Already have one? "}
          <button
            className="font-medium text-primary hover:underline"
            onClick={() => {
              setErr("");
              setMode(mode === "in" ? "up" : "in");
            }}
          >
            {mode === "in" ? "Create one" : "Sign in"}
          </button>
        </p>
      </Card>
    </div>
  );
}
