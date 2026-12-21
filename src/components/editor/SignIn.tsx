import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { Starburst } from "@/components/portfolio/SiteHeader";
import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";

function GoogleLogo() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="!size-[18px]"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center bg-background px-5 py-12">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5">
          <Starburst className="size-4" />
          <span className="label-mono">Site editor</span>
        </div>
        {children}
        <Link to="/" className="label-mono mt-8 inline-block hover:text-terracotta-ink">
          ← Back to the site
        </Link>
      </div>
    </div>
  );
}

export function SignIn() {
  const [busy, setBusy] = useState(false);

  const signIn = async (provider: "google" | "lovable") => {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: `${window.location.origin}/edit`,
    });
    if (result.error) {
      toast.error("Sign-in didn’t complete. Only the site’s owner can sign in here.");
      setBusy(false);
      return;
    }
    if (result.redirected) return;
    setBusy(false);
  };

  return (
    <Frame>
      <h1 className="mt-6 font-serif text-4xl">Sign in to edit your site</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Only the site’s owner can sign in and change it. New accounts can’t be created here, so
        sign in with the owner’s account.
      </p>
      <div className="mt-8 grid gap-3">
        <Button
          type="button"
          disabled={busy}
          onClick={() => void signIn("google")}
          className="h-11 w-full gap-[10px] border border-[#747775] bg-white px-3 font-medium text-[#1F1F1F] shadow-none hover:bg-white/90 dark:border-[#8E918F] dark:bg-[#131314] dark:text-[#E3E3E3] dark:hover:bg-[#131314]/90"
        >
          <GoogleLogo />
          Continue with Google
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => void signIn("lovable")}
          className="h-11 w-full shadow-none"
        >
          <LovableMark className="!size-[18px]" />
          Continue with Lovable
        </Button>
      </div>
    </Frame>
  );
}

export function NotOwner({ email }: { email: string }) {
  return (
    <Frame>
      <h1 className="mt-6 font-serif text-4xl">This site already has an owner</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {email ? `You’re signed in as ${email}, which` : "This account"} isn’t the account that owns
        this site, so it can’t make changes. Sign out and use the owner’s account instead.
      </p>
      <Button
        type="button"
        variant="outline"
        className="mt-8 h-11 w-full shadow-none"
        onClick={() => void supabase.auth.signOut()}
      >
        Sign out
      </Button>
    </Frame>
  );
}
