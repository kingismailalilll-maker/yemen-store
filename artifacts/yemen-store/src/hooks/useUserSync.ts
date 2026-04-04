import { useEffect } from "react";
import { useUser } from "@clerk/react";
import { getApiUrl } from "@/lib/api";

export function useUserSync() {
  const { user, isSignedIn, isLoaded } = useUser();

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user) return;

    const email = user.primaryEmailAddress?.emailAddress;
    const name = user.fullName || user.firstName;
    const imageUrl = user.imageUrl;

    if (!email) return;

    fetch(getApiUrl("/api/users/sync"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, name, imageUrl }),
    }).catch(() => {});
  }, [isLoaded, isSignedIn, user?.id]);
}
