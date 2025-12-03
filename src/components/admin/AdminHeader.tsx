"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AUTH_COOKIE, removeAuthCookie } from "@/lib/sessionCookies";
import { useSessionStore } from "@/store/sessionStore";
import Cookies from "js-cookie";

export default function AdminHeader() {
  const router = useRouter();
  const clear = useSessionStore((s) => s.clear);
  const storeToken = useSessionStore((s) => s.token);
  const token = storeToken || Cookies.get(AUTH_COOKIE) || "";
  console.log("AdminHeader token:", token);

  const onLogout = () => {
    removeAuthCookie();
    clear();
    router.replace("/admin/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="font-semibold text-slate-900">Admin Panel</div>
        {token && (
          <Button variant="outline" onClick={onLogout}>
            Logout
          </Button>
        )}
      </div>
    </header>
  );
}
