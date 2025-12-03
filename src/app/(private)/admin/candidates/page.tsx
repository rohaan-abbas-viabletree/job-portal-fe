"use client";

import * as React from "react";
import Cookies from "js-cookie";
import { toast } from "sonner";

import { gqlClient } from "@/lib/gqlClient";
import { useSessionStore } from "@/store/sessionStore";
import { AUTH_COOKIE } from "@/lib/sessionCookies";
import { CandidatesListDocument } from "@/gql/graphql";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function useDebounced<T>(value: T, delay = 400) {
  const [v, setV] = React.useState(value);
  React.useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

function formatDate(iso?: string | null) {
  if (!iso) return "-";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "-" : d.toLocaleString();
}

function safeText(v: any) {
  return (v ?? "").toString().trim();
}

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || "";

function resolveFileUrl(url?: string | null) {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  return `${STRAPI_URL}${url}`;
}

type Opt = { value: string; label: string };

const GENDER_OPTS: Opt[] = [
  { value: "all", label: "All Gender" },
  { value: "Male", label: "Male" },
  { value: "Female", label: "Female" },
];

const EXPERIENCE_OPTS: Opt[] = [
  { value: "all", label: "All Experience" },
  { value: "months_0_5", label: "0–5 months" },
  { value: "months_6_11", label: "6–11 months" },
  { value: "years_1_2", label: "1–2 years" },
  { value: "years_3_5", label: "3–5 years" },
  { value: "years_5_plus", label: "5+ years" },
];

const AVAIL_OPTS: Opt[] = [
  { value: "all", label: "All Availability" },
  { value: "immediate", label: "Immediate" },
  { value: "less_than_1_month", label: "< 1 month" },
  { value: "one_month", label: "1 month" },
  { value: "two_months", label: "2 months" },
];

const JOBTYPE_OPTS: Opt[] = [
  { value: "all", label: "All Job Types" },
  { value: "full_time", label: "Full Time" },
  { value: "part_time", label: "Part Time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
];

function labelFrom(opts: Opt[], val?: string | null) {
  const v = safeText(val);
  return opts.find((o) => o.value === v)?.label || v || "-";
}

export default function CandidatesPage() {
  const storeToken = useSessionStore((s) => s.token);
  const token = storeToken || Cookies.get(AUTH_COOKIE) || "";

  const [loading, setLoading] = React.useState(false);

  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  const [search, setSearch] = React.useState("");
  const debouncedSearch = useDebounced(search, 450);

  const [gender, setGender] = React.useState("all");
  const [experience, setExperience] = React.useState("all");
  const [availability, setAvailability] = React.useState("all");
  const [jobType, setJobType] = React.useState("all");

  const [rows, setRows] = React.useState<any[]>([]);
  const [pageInfo, setPageInfo] = React.useState({
    page: 1,
    pageSize: 10,
    pageCount: 1,
    total: 0,
  });

  const activeFilterCount =
    (debouncedSearch.trim() ? 1 : 0) +
    (gender !== "all" ? 1 : 0) +
    (experience !== "all" ? 1 : 0) +
    (availability !== "all" ? 1 : 0) +
    (jobType !== "all" ? 1 : 0);

  const buildFilters = React.useCallback(() => {
    const and: any[] = [];

    if (gender !== "all") and.push({ gender: { eq: gender } });
    if (experience !== "all") and.push({ experience: { eq: experience } });
    if (availability !== "all")
      and.push({ availability: { eq: availability } });
    if (jobType !== "all") and.push({ jobType: { eq: jobType } });

    const s = debouncedSearch.trim();
    if (s) {
      and.push({
        or: [
          { name: { containsi: s } },
          { email: { containsi: s } },
          { phoneNumber: { containsi: s } },
          { applyFor: { containsi: s } },
          { city: { containsi: s } },
          { country: { containsi: s } },
        ],
      });
    }

    return and.length ? { and } : undefined;
  }, [gender, experience, availability, jobType, debouncedSearch]);

  const fetchData = React.useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);

      const res = await gqlClient(token).request(CandidatesListDocument, {
        page,
        pageSize,
        filters: buildFilters(),
      });

      const conn: any = (res as any)?.candidates_connection;
      setRows(conn?.nodes || []);
      setPageInfo(conn?.pageInfo || { page, pageSize, pageCount: 1, total: 0 });
    } catch (e: any) {
      toast.error(
        e?.response?.errors?.[0]?.message || "Failed to load candidates"
      );
    } finally {
      setLoading(false);
    }
  }, [token, page, pageSize, buildFilters]);

  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch, gender, experience, availability, jobType, pageSize]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const clearFilters = () => {
    setSearch("");
    setGender("all");
    setExperience("all");
    setAvailability("all");
    setJobType("all");
    setPage(1);
  };

  const showingFrom =
    pageInfo.total === 0 ? 0 : (pageInfo.page - 1) * pageInfo.pageSize + 1;
  const showingTo = Math.min(pageInfo.page * pageInfo.pageSize, pageInfo.total);

  return (
    <div className="space-y-5">
      <Card className="border-slate-200/70 shadow-md bg-gradient-to-b from-white to-slate-50/40 overflow-hidden">
        <CardHeader className="space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="text-2xl tracking-tight">
                Candidates
              </CardTitle>
              <p className="text-sm text-slate-500">
                Search, filter candidates and quickly download resumes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge className="rounded-full bg-emerald-600 text-white hover:bg-emerald-600">
                Total: {pageInfo.total}
              </Badge>

              {activeFilterCount > 0 && (
                <Badge
                  variant="outline"
                  className="rounded-full border-emerald-200 text-emerald-700 bg-white"
                >
                  Filters: {activeFilterCount}
                </Badge>
              )}

              <Button
                variant="outline"
                onClick={clearFilters}
                disabled={loading && rows.length === 0}
                className="border-slate-200 bg-white hover:bg-slate-50"
              >
                Clear
              </Button>

              <Button
                onClick={fetchData}
                disabled={loading}
                className="bg-slate-900 text-white hover:bg-slate-900/90"
              >
                {loading ? "Loading..." : "Refresh"}
              </Button>
            </div>
          </div>
        </CardHeader>

        <Separator />

        <CardContent className="space-y-4 pt-5">
          {/* Toolbar */}
          <div className="rounded-2xl border border-slate-200 bg-white/80 backdrop-blur p-3 shadow-sm">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-1 flex-wrap items-center gap-2">
                <div className="min-w-[260px] flex-1">
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, email, phone, city, apply for..."
                    className="h-10 bg-white"
                  />
                </div>

                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger className="h-10 w-[170px] bg-white">
                    <SelectValue placeholder="Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    {GENDER_OPTS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={experience} onValueChange={setExperience}>
                  <SelectTrigger className="h-10 w-[190px] bg-white">
                    <SelectValue placeholder="Experience" />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPERIENCE_OPTS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={availability} onValueChange={setAvailability}>
                  <SelectTrigger className="h-10 w-[180px] bg-white">
                    <SelectValue placeholder="Availability" />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAIL_OPTS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={jobType} onValueChange={setJobType}>
                  <SelectTrigger className="h-10 w-[170px] bg-white">
                    <SelectValue placeholder="Job Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {JOBTYPE_OPTS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b">
              <div className="text-sm font-semibold text-slate-800">
                Results
              </div>
              <div className="text-xs text-slate-500">
                Showing {showingFrom}–{showingTo} of {pageInfo.total}
              </div>
              <div className="flex items-center justify-end gap-2">
                <Select
                  value={String(pageSize)}
                  onValueChange={(v) => setPageSize(Number(v))}
                >
                  <SelectTrigger className="h-10 w-[140px] bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10 / page</SelectItem>
                    <SelectItem value="20">20 / page</SelectItem>
                    <SelectItem value="50">50 / page</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/80">
                    <TableHead className="min-w-[180px] text-slate-700 font-semibold">
                      Name
                    </TableHead>
                    <TableHead className="min-w-[220px] text-slate-700 font-semibold">
                      Email
                    </TableHead>
                    <TableHead className="min-w-[160px] text-slate-700 font-semibold">
                      Phone
                    </TableHead>
                    <TableHead className="min-w-[200px] text-slate-700 font-semibold">
                      Apply For
                    </TableHead>
                    <TableHead className="min-w-[160px] text-slate-700 font-semibold text-right">
                      Salary Expectation
                    </TableHead>

                    <TableHead className="min-w-[220px] text-slate-700 font-semibold">
                      Location
                    </TableHead>
                    <TableHead className="min-w-[320px] text-slate-700 font-semibold">
                      Tags
                    </TableHead>
                    <TableHead className="min-w-[190px] text-slate-700 font-semibold">
                      Created
                    </TableHead>
                    <TableHead className="min-w-[160px] text-right text-slate-700 font-semibold">
                      Resume
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {loading && rows.length === 0 ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={8}>
                          <div className="grid grid-cols-8 gap-3">
                            {Array.from({ length: 8 }).map((__, j) => (
                              <Skeleton key={j} className="h-5 w-full" />
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : rows.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="py-12 text-center text-slate-500"
                      >
                        No candidates found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    rows.map((c, idx) => {
                      const resume = Array.isArray(c?.resume)
                        ? c.resume[0]
                        : c?.resume;
                      const resumeUrl = resolveFileUrl(resume?.url);

                      return (
                        <TableRow
                          key={c.documentId}
                          className={[
                            idx % 2 === 0 ? "bg-white" : "bg-slate-50/40",
                            "hover:bg-emerald-50/40 transition-colors",
                          ].join(" ")}
                        >
                          <TableCell className="font-semibold text-slate-900">
                            {c.name || "-"}
                          </TableCell>

                          <TableCell className="text-slate-700">
                            <span className="underline-offset-2 hover:underline">
                              {c.email || "-"}
                            </span>
                          </TableCell>

                          <TableCell className="text-slate-700">
                            {c.phoneNumber || "-"}
                          </TableCell>

                          <TableCell className="text-slate-700">
                            {c.applyFor || "-"}
                          </TableCell>
                          <TableCell className="text-right text-slate-700">
                            {c.salaryExpectation
                              ? `PKR ${Number(
                                  c.salaryExpectation
                                ).toLocaleString()}`
                              : "—"}
                          </TableCell>

                          <TableCell className="text-slate-700">
                            {[c.city, c.country].filter(Boolean).join(", ") ||
                              "-"}
                          </TableCell>

                          <TableCell>
                            <div className="flex flex-wrap gap-1.5">
                              {c.gender && (
                                <Badge className="rounded-full bg-slate-100 text-slate-800 hover:bg-slate-100">
                                  {labelFrom(GENDER_OPTS, c.gender)}
                                </Badge>
                              )}
                              {c.experience && (
                                <Badge
                                  variant="outline"
                                  className="rounded-full border-slate-200 text-slate-700 bg-white"
                                >
                                  {labelFrom(EXPERIENCE_OPTS, c.experience)}
                                </Badge>
                              )}
                              {c.availability && (
                                <Badge
                                  variant="outline"
                                  className="rounded-full border-emerald-200 text-emerald-700 bg-white"
                                >
                                  {labelFrom(AVAIL_OPTS, c.availability)}
                                </Badge>
                              )}
                              {c.jobType && (
                                <Badge className="rounded-full bg-emerald-600 text-white hover:bg-emerald-600">
                                  {labelFrom(JOBTYPE_OPTS, c.jobType)}
                                </Badge>
                              )}
                            </div>
                          </TableCell>

                          <TableCell className="text-slate-700">
                            {formatDate(c.createdAt)}
                          </TableCell>

                          <TableCell className="text-right">
                            {resumeUrl ? (
                              <a
                                className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
                                href={resumeUrl}
                                target="_blank"
                                rel="noreferrer"
                              >
                                Download
                                {typeof resume?.size === "number" && (
                                  <span className="text-xs font-normal text-slate-500">
                                    {resume.size} KB
                                  </span>
                                )}
                              </a>
                            ) : (
                              <span className="text-sm text-slate-500">—</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Bottom Bar with centered pagination */}
            <div className="border-t bg-white">
              <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm text-slate-600">
                  Total: <span className="font-semibold">{pageInfo.total}</span>{" "}
                  • Page <span className="font-semibold">{pageInfo.page}</span>{" "}
                  / <span className="font-semibold">{pageInfo.pageCount}</span>
                </div>

                <div className="flex w-full justify-center sm:w-auto sm:justify-end gap-2">
                  <Button
                    variant="outline"
                    className="min-w-[110px] border-slate-200 bg-white hover:bg-slate-50"
                    disabled={loading || page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    className="min-w-[110px] border-slate-200 bg-white hover:bg-slate-50"
                    disabled={loading || page >= pageInfo.pageCount}
                    onClick={() =>
                      setPage((p) => Math.min(pageInfo.pageCount, p + 1))
                    }
                  >
                    Next
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {!STRAPI_URL && (
            <p className="text-xs text-amber-600">
              Note: Set <b>NEXT_PUBLIC_STRAPI_URL</b> (e.g.
              http://localhost:1337) to make resume download links work if
              Strapi returns relative URLs.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
