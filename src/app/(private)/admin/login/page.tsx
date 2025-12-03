"use client";

import * as React from "react";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { gqlClient } from "@/lib/gqlClient";
import { LoginDocument, MeDocument } from "@/gql/graphql";

import { useSessionStore } from "@/store/sessionStore";
import { setAuthCookie } from "@/lib/sessionCookies";

const schema = z.object({
  identifier: z.string().min(3, "Email/username required"),
  password: z.string().min(6, "Min 6 characters"),
});

export default function AdminLoginPage() {
  const router = useRouter();
  const setStoreToken = useSessionStore((s) => s.setToken);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: "", password: "" },
  });

  async function onSubmit(values: z.infer<typeof schema>) {
    try {
      const client = gqlClient();

      const res = await client.request(LoginDocument, {
        input: { identifier: values.identifier, password: values.password },
      });

      const jwt = (res as any)?.login?.jwt;
      if (!jwt) {
        toast.error("Login failed");
        return;
      }

      // optional: check role
      const meRes = await gqlClient(jwt).request(MeDocument);
      const roleName = (meRes as any)?.me?.role?.name;

      // if you want role restriction, keep it, warna remove
      if (roleName !== "Authenticated") {
        toast.error("Admin access required.");
        return;
      }

      // ✅ cookie for middleware
      setAuthCookie(jwt);
      useSessionStore.getState().setToken(jwt);

      // ✅ zustand for client state
      setStoreToken(jwt);

      toast.success("Logged in");
      router.replace("/admin/candidates");
    } catch (e: any) {
      toast.error(e?.response?.errors?.[0]?.message || "Invalid credentials");
    }
  }

  return (
    <div className="mx-auto mt-16 max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>Admin Login</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4">
              <FormField
                control={form.control}
                name="identifier"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email / Username</FormLabel>
                    <FormControl>
                      <Input placeholder="admin@email.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit">Login</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
