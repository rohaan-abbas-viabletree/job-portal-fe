"use client";

import React from "react";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div
            className="grid h-10 w-10 place-items-center rounded-xl text-white shadow-sm"
            style={{ backgroundColor: "#0F6E5E" }}
          >
            <span className="text-sm font-bold">HR</span>
          </div>

          <div className="leading-tight">
            <p className="text-base font-semibold text-slate-900">
              Candidate Portal
            </p>
            <p className="text-xs text-slate-500">
              Apply in less than 2 minutes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className="hidden sm:inline-flex items-center rounded-full px-3 py-1 text-xs font-medium"
            style={{
              backgroundColor: "rgba(22,185,162,0.12)",
              color: "#0F6E5E",
            }}
          >
            Fast Apply
          </span>

          {/* Now event handlers allowed because this is client */}
          <button
            type="button"
            className="rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
            style={{ backgroundColor: "rgb(22 185 162)" }}
            onClick={() => alert("Support clicked")}
          >
            Support
          </button>
        </div>
      </div>

      <div
        className="h-1 w-full"
        style={{
          background:
            "linear-gradient(90deg, rgba(15,110,94,1), rgb(22 185 162))",
        }}
      />
    </header>
  );
}
