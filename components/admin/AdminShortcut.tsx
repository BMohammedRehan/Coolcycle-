"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function AdminShortcut() {
  const router = useRouter();

  useEffect(() => {
    let tapCount = 0;
    let lastTap = 0;

    function openAdminLogin() {
      router.push("/admin-login");
      tapCount = 0;
      lastTap = 0;
    }

    function onLogoTap() {
      const now = Date.now();
      tapCount = now - lastTap < 2000 ? tapCount + 1 : 1;
      lastTap = now;
      if (tapCount >= 5) openAdminLogin();
    }

    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      const isEditing =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
      if (
        !isEditing &&
        event.ctrlKey &&
        event.shiftKey &&
        event.key.toLowerCase() === "a"
      ) {
        event.preventDefault();
        openAdminLogin();
      }
    }

    window.addEventListener("coolcycle:logo-tap", onLogoTap);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("coolcycle:logo-tap", onLogoTap);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [router]);

  return null;
}
