"use client";

import Cookies from "js-cookie";

export const AUTH_COOKIE = "admin_token";

export const setAuthCookie = (token: string) => {
  Cookies.set(AUTH_COOKIE, token, { path: "/" });
};

export const removeAuthCookie = () => {
  Cookies.remove(AUTH_COOKIE, { path: "/" });
};
