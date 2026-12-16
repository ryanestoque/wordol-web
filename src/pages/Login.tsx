import Hero from "@/components/common/Hero";
import PageLayout from "@/components/common/PageLayout";
import Footer from "@/components/common/Footer";
import HowToPlay from "@/components/common/HowToPlay";
import { ActionButton } from "@/components/common/ActionButton";
import { useNavigate } from "react-router-dom";
import { auth, googleProvider } from "@/lib/firebase";
import { signInWithPopup } from "firebase/auth";
import { toast } from "sonner";
import { useState } from "react";

function GoogleMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4 shrink-0"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleGoogleSignIn() {
    if (loading) return;
    setLoading(true);
    setErrorMessage(null);
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      const user = userCredential.user;

      try {
        const [{ doc, getDoc, setDoc }, { db }] = await Promise.all([
          import("firebase/firestore"),
          import("@/lib/firestore"),
        ]);
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);

        if (!userDoc.exists()) {
          await setDoc(userDocRef, {
            username: user.displayName || user.email?.split("@")[0] || "player",
            email: user.email,
            stats: {
              gamesPlayed: 0,
              wins: 0,
              currentStreak: 0,
              maxStreak: 0,
            },
          });
        }
      } catch (profileErr) {
        console.error("Failed to initialize user profile:", profileErr);
      }

      toast.success("Logged in with Google!");
      navigate("/home");
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === "auth/cancelled-popup-request") {
        return;
      }
      console.error(err);
      if (code === "auth/popup-closed-by-user") {
        toast.info("Sign-in cancelled.");
      } else if (code === "auth/popup-blocked") {
        const msg =
          "Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.";
        setErrorMessage(msg);
        toast.error(msg);
      } else if (code === "auth/network-request-failed") {
        const msg = "Network error. Please check your connection and try again.";
        setErrorMessage(msg);
        toast.error(msg);
      } else {
        const msg = "Google sign-in failed. Please try again.";
        setErrorMessage(msg);
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageLayout footer={<Footer />}>
      <div className="flex-1 flex flex-col items-center justify-center w-full mb-8">
        <Hero />

        <div className="flex flex-col items-center gap-3 w-full max-w-[300px]">
          <ActionButton
            loading={loading}
            loadingText="Signing in..."
            onClick={handleGoogleSignIn}
            className="gap-3 font-inter-semibold shadow-xs"
          >
            <span className="size-6 rounded-full bg-primary-foreground dark:bg-transparent flex items-center justify-center shrink-0">
              <GoogleMark />
            </span>
            <span>Sign in with Google</span>
          </ActionButton>

          <HowToPlay context="secondary" />

          {errorMessage && (
            <p
              role="alert"
              className="text-sm text-destructive text-center font-inter-medium text-pretty"
            >
              {errorMessage}
            </p>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
