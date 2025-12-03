"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { UploadCloud, X, FileText } from "lucide-react";

import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";

import { Country, City } from "country-state-city";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";

import { SearchSelect } from "@/components/ui/search-select";

import { gqlClient } from "@/lib/gqlClient";
import { CreateCandidateDocument, type CandidateInput } from "@/gql/graphql";

import {
  GENDER,
  EXPERIENCE_OPTIONS,
  AVAILABILITY_OPTIONS,
  JOB_TYPE_OPTIONS,
  mapGenderToApi,
  mapExperienceToApi,
  mapAvailabilityToApi,
  mapJobTypeToApi,
} from "@/lib/candidateEnums";

const BRAND = "#0F6E5E";
const ACCENT = "#16B9A2";

const MAX_FILE_MB = 10;
const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
const ACCEPT_EXT = [".pdf", ".doc", ".docx"];
const ACCEPT_MIME = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

// "1234567" -> "1,234,567"
function formatCommaNumber(raw: string) {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
function parseCommaNumber(raw: string) {
  const digits = raw.replace(/[^\d]/g, "");
  return digits ? Number(digits) : 0;
}

const schema = z.object({
  name: z.string().trim().min(3, "Name is required"),
  email: z.string().trim().min(1, "Email is required").email("Invalid email"),

  phoneNumber: z
    .string()
    .trim()
    .min(1, "Phone number is required")
    .refine((v) => isValidPhoneNumber(v), "Invalid phone number"),

  gender: z.enum(GENDER, { message: "Select gender" }),
  experience: z.enum(
    EXPERIENCE_OPTIONS.map((x) => x.value) as [string, ...string[]],
    {
      message: "Select experience",
    }
  ),
  availability: z.enum(
    AVAILABILITY_OPTIONS.map((x) => x.value) as [string, ...string[]],
    {
      message: "Select availability",
    }
  ),
  jobType: z.enum(
    JOB_TYPE_OPTIONS.map((x) => x.value) as [string, ...string[]],
    {
      message: "Select job type",
    }
  ),

  countryIso: z.string().trim().min(1, "Country is required"),
  city: z.string().trim().min(1, "City is required"),

  applyFor: z.string().trim().min(2, "Apply for is required"),

  salaryExpectation: z
    .string()
    .trim()
    .min(1, "Salary expectation is required")
    .refine((v) => parseCommaNumber(v) > 0, "Enter a valid salary"),

  resumeFiles: z
    .array(z.instanceof(File))
    .min(1, "Resume is required")
    .refine(
      (files) => files.every((f) => f.size <= MAX_FILE_BYTES),
      `Each file must be <= ${MAX_FILE_MB}MB`
    )
    .refine(
      (files) =>
        files.every(
          (f) =>
            ACCEPT_MIME.includes(f.type) ||
            ACCEPT_EXT.some((ext) => f.name.toLowerCase().endsWith(ext))
        ),
      "Only PDF / DOC / DOCX files are allowed"
    ),
});

type FormValues = z.infer<typeof schema>;

export default function CandidateApplyForm() {
  const [submitting, setSubmitting] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const countries = useMemo(() => {
    return Country.getAllCountries()
      .map((c) => ({ isoCode: c.isoCode, name: c.name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const countryNameByIso = useMemo(() => {
    const m = new Map<string, string>();
    countries.forEach((c) => m.set(c.isoCode, c.name));
    return m;
  }, [countries]);

  const countryOptions = useMemo(
    () => countries.map((c) => ({ value: c.isoCode, label: c.name })),
    [countries]
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      phoneNumber: "",
      gender: undefined as any,
      experience: undefined as any,
      availability: undefined as any,
      jobType: undefined as any,
      countryIso: "",
      city: "",
      applyFor: "",
      salaryExpectation: "",
      resumeFiles: [],
    },
    mode: "onChange",
    reValidateMode: "onChange",
  });

  const selectedCountryIso = form.watch("countryIso");
  const files = form.watch("resumeFiles");

  const cities = useMemo(() => {
    if (!selectedCountryIso) return [];
    const raw = City.getCitiesOfCountry(selectedCountryIso) || [];

    const seen = new Set<string>();
    return raw
      .map((c) => (c?.name || "").trim())
      .filter(Boolean)
      .filter((n) => {
        const k = n.toLowerCase();
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      })
      .sort((a, b) => a.localeCompare(b));
  }, [selectedCountryIso]);

  const cityOptions = useMemo(
    () => cities.map((n) => ({ value: n, label: n })),
    [cities]
  );

  // country change → city reset (no instant error)
  useEffect(() => {
    form.setValue("city", "", { shouldDirty: true, shouldValidate: false });
    form.clearErrors("city");
  }, [selectedCountryIso]); // eslint-disable-line react-hooks/exhaustive-deps

  const filesKey = useMemo(
    () => files.map((f) => `${f.name}-${f.size}-${f.lastModified}`).join("|"),
    [files]
  );

  // ✅ Progress (working percentage line)
  const progress = useMemo(() => {
    const v = form.getValues();
    const requiredKeys: (keyof FormValues)[] = [
      "name",
      "email",
      "phoneNumber",
      "gender",
      "jobType",
      "experience",
      "availability",
      "countryIso",
      "city",
      "applyFor",
      "salaryExpectation",
      "resumeFiles",
    ];

    const filled = requiredKeys.reduce((acc, k) => {
      const val: any = (v as any)[k];
      if (k === "resumeFiles")
        return acc + (Array.isArray(val) && val.length ? 1 : 0);
      return acc + (val && String(val).trim().length ? 1 : 0);
    }, 0);

    const pct = Math.round((filled / requiredKeys.length) * 100);
    return Math.min(100, Math.max(0, pct));
  }, [
    form.watch("name"),
    form.watch("email"),
    form.watch("phoneNumber"),
    form.watch("gender"),
    form.watch("jobType"),
    form.watch("experience"),
    form.watch("availability"),
    form.watch("countryIso"),
    form.watch("city"),
    form.watch("applyFor"),
    form.watch("salaryExpectation"),
    form.watch("resumeFiles"),
  ]);

  function mergeFiles(next: File[]) {
    const map = new Map<string, File>();
    for (const f of form.getValues("resumeFiles") || [])
      map.set(`${f.name}-${f.size}-${f.lastModified}`, f);
    for (const f of next) map.set(`${f.name}-${f.size}-${f.lastModified}`, f);

    form.setValue("resumeFiles", Array.from(map.values()), {
      shouldValidate: true,
      shouldDirty: true,
    });
  }

  function removeFile(key: string) {
    const next = (form.getValues("resumeFiles") || []).filter(
      (f) => `${f.name}-${f.size}-${f.lastModified}` !== key
    );
    form.setValue("resumeFiles", next, {
      shouldValidate: true,
      shouldDirty: true,
    });
  }

  function validateAndPick(incoming: File[]) {
    const rejected: string[] = [];
    const accepted: File[] = [];

    for (const f of incoming) {
      const okType =
        ACCEPT_MIME.includes(f.type) ||
        ACCEPT_EXT.some((ext) => f.name.toLowerCase().endsWith(ext));

      if (!okType) {
        rejected.push(`${f.name} (type not allowed)`);
        continue;
      }
      if (f.size > MAX_FILE_BYTES) {
        rejected.push(`${f.name} (max ${MAX_FILE_MB}MB)`);
        continue;
      }
      accepted.push(f);
    }

    if (rejected.length) {
      toast.error("Some files were rejected", {
        description:
          rejected.slice(0, 4).join(", ") + (rejected.length > 4 ? "..." : ""),
      });
    }
    if (accepted.length) mergeFiles(accepted);
  }

  async function uploadResumes(files: File[]) {
    const base = process.env.NEXT_PUBLIC_STRAPI_URL!;
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));

    const res = await fetch(`${base}/api/upload`, { method: "POST", body: fd });
    const out = await res.json().catch(() => null);
    if (!res.ok) throw new Error(out?.error?.message || "Upload failed");

    return Array.isArray(out)
      ? out.map((x: any) => String(x?.id)).filter(Boolean)
      : [];
  }

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    const tId = toast.loading("Submitting application...");

    try {
      const resumeIds = await uploadResumes(values.resumeFiles);
      const countryName =
        countryNameByIso.get(values.countryIso) || values.countryIso;

      const salaryNumber = parseCommaNumber(values.salaryExpectation);

      const payload: CandidateInput = {
        name: values.name,
        email: values.email,
        phoneNumber: values.phoneNumber,
        gender: mapGenderToApi(values.gender),
        experience: mapExperienceToApi(values.experience as any),
        availability: mapAvailabilityToApi(values.availability as any),
        jobType: mapJobTypeToApi(values.jobType as any),
        country: countryName,
        city: values.city,
        applyFor: values.applyFor,
        // 👇 if your schema is string, replace with: salaryExpectation: values.salaryExpectation
        salaryExpectation: salaryNumber as any,
        resume: resumeIds,
      };

      await gqlClient().request(CreateCandidateDocument, { data: payload });

      toast.success("Application submitted!", {
        id: tId,
        description: "We’ve received your application successfully.",
      });

      form.reset();
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (e: any) {
      const msg =
        e?.response?.errors?.[0]?.message || e?.message || "Submit failed";
      toast.error("Submission failed", { id: tId, description: msg });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="font-poppins overflow-x-hidden">
      <div className="min-h-screen w-full px-4 py-6 sm:py-10 flex justify-center sm:items-center items-start">
        <Card className="w-full max-w-3xl rounded-2xl border border-slate-200/70 bg-white shadow-[0_18px_50px_rgba(15,110,94,0.12)] overflow-hidden">
          <CardHeader className="border-b bg-white">
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="text-2xl tracking-tight text-slate-900">
                  Candidate Application
                </CardTitle>
                <p className="mt-1 text-sm text-slate-500">
                  Fill your details and upload your resume.
                </p>
              </div>

              <div
                className="hidden sm:flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium"
                style={{
                  backgroundColor: "rgba(22,185,162,0.12)",
                  color: BRAND,
                }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: ACCENT }}
                />
                {progress}% Complete
              </div>
            </div>

            {/* ✅ Working Progress line */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Progress</span>
                <span className="font-medium" style={{ color: BRAND }}>
                  {progress}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full rounded-full bg-slate-100">
                <div
                  className="h-2 rounded-full transition-[width] duration-500 ease-out"
                  style={{ width: `${progress}%`, backgroundColor: ACCENT }}
                />
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6 sm:p-8">
            {/* PhoneInput global tweaks */}
            <style jsx global>{`
              .PhoneInput {
                display: flex;
                align-items: center;
                gap: 10px;
                width: 100%;
              }
              .PhoneInputCountry {
                margin: 0;
              }
              .PhoneInputInput {
                width: 100%;
                outline: none;
                border: none;
                background: transparent;
                font-size: 14px;
              }
              .PhoneInputInput::placeholder {
                color: rgb(148 163 184);
              }
            `}</style>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="grid gap-7"
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-800">
                          Name <span className="text-rose-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="Your full name"
                            className={[
                              "h-11 rounded-xl bg-white shadow-sm transition",
                              "border-slate-200 focus-visible:ring-2 focus-visible:ring-[#16B9A2]/35 focus-visible:border-[#16B9A2]",
                              fieldState.error &&
                                "border-rose-500 focus-visible:ring-rose-200 focus-visible:border-rose-500",
                            ].join(" ")}
                          />
                        </FormControl>
                        <FormMessage className="text-xs text-rose-600 animate-in fade-in" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-800">
                          Email <span className="text-rose-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="email"
                            placeholder="name@email.com"
                            className={[
                              "h-11 rounded-xl bg-white shadow-sm transition",
                              "border-slate-200 focus-visible:ring-2 focus-visible:ring-[#16B9A2]/35 focus-visible:border-[#16B9A2]",
                              fieldState.error &&
                                "border-rose-500 focus-visible:ring-rose-200 focus-visible:border-rose-500",
                            ].join(" ")}
                          />
                        </FormControl>
                        <FormMessage className="text-xs text-rose-600 animate-in fade-in" />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Phone */}
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-slate-800">
                        Phone Number <span className="text-rose-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <div
                          className={[
                            "h-11 rounded-xl border bg-white px-3 py-2 shadow-sm transition",
                            "border-slate-200 focus-within:ring-2 focus-within:ring-[#16B9A2]/35 focus-within:border-[#16B9A2]",
                            fieldState.error &&
                              "border-rose-500 focus-within:ring-rose-200 focus-within:border-rose-500",
                          ].join(" ")}
                        >
                          <PhoneInput
                            international
                            defaultCountry="PK"
                            placeholder="+92 300 1234567"
                            value={field.value || undefined}
                            onChange={(v) => {
                              field.onChange(v ?? "");
                              form.trigger("phoneNumber"); // ✅ runtime validation
                            }}
                          />
                        </div>
                      </FormControl>
                      <FormDescription className="text-xs text-slate-500">
                        Use international format.
                      </FormDescription>
                      <FormMessage className="text-xs text-rose-600 animate-in fade-in" />
                    </FormItem>
                  )}
                />

                {/* Selects */}
                <div className="grid gap-5 md:grid-cols-2">
                  {/* Gender */}
                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-800">
                          Gender <span className="text-rose-500">*</span>
                        </FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger
                              className={[
                                "h-11 w-full rounded-xl bg-white shadow-sm transition",
                                "border-slate-200 focus:ring-2 focus:ring-[#16B9A2]/35 focus:border-[#16B9A2]",
                                fieldState.error &&
                                  "border-rose-500 focus:ring-rose-200 focus:border-rose-500",
                              ].join(" ")}
                            >
                              <SelectValue placeholder="Select gender" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            {GENDER.map((g) => (
                              <SelectItem key={g} value={g}>
                                {g}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-xs text-rose-600 animate-in fade-in" />
                      </FormItem>
                    )}
                  />

                  {/* Job Type */}
                  <FormField
                    control={form.control}
                    name="jobType"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-800">
                          Job Type <span className="text-rose-500">*</span>
                        </FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger
                              className={[
                                "h-11 w-full rounded-xl bg-white shadow-sm transition",
                                "border-slate-200 focus:ring-2 focus:ring-[#16B9A2]/35 focus:border-[#16B9A2]",
                                fieldState.error &&
                                  "border-rose-500 focus:ring-rose-200 focus:border-rose-500",
                              ].join(" ")}
                            >
                              <SelectValue placeholder="Select job type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            {JOB_TYPE_OPTIONS.map((t) => (
                              <SelectItem key={t.value} value={t.value}>
                                {t.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-xs text-rose-600 animate-in fade-in" />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  {/* Experience */}
                  <FormField
                    control={form.control}
                    name="experience"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-800">
                          Experience <span className="text-rose-500">*</span>
                        </FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger
                              className={[
                                "h-11 w-full rounded-xl bg-white shadow-sm transition",
                                "border-slate-200 focus:ring-2 focus:ring-[#16B9A2]/35 focus:border-[#16B9A2]",
                                fieldState.error &&
                                  "border-rose-500 focus:ring-rose-200 focus:border-rose-500",
                              ].join(" ")}
                            >
                              <SelectValue placeholder="Select experience" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            {EXPERIENCE_OPTIONS.map((x) => (
                              <SelectItem key={x.value} value={x.value}>
                                {x.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-xs text-rose-600 animate-in fade-in" />
                      </FormItem>
                    )}
                  />

                  {/* Availability */}
                  <FormField
                    control={form.control}
                    name="availability"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-800">
                          Availability <span className="text-rose-500">*</span>
                        </FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger
                              className={[
                                "h-11 w-full rounded-xl bg-white shadow-sm transition",
                                "border-slate-200 focus:ring-2 focus:ring-[#16B9A2]/35 focus:border-[#16B9A2]",
                                fieldState.error &&
                                  "border-rose-500 focus:ring-rose-200 focus:border-rose-500",
                              ].join(" ")}
                            >
                              <SelectValue placeholder="Select availability" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            {AVAILABILITY_OPTIONS.map((x) => (
                              <SelectItem key={x.value} value={x.value}>
                                {x.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-xs text-rose-600 animate-in fade-in" />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Country / City (SearchSelect) */}
                <div className="grid gap-5 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="countryIso"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-800">
                          Country <span className="text-rose-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <SearchSelect
                            value={field.value}
                            onChange={(v) => {
                              field.onChange(v);
                              form.clearErrors("city");
                            }}
                            options={countryOptions}
                            placeholder="Select country"
                            searchPlaceholder="Search country..."
                            invalid={!!fieldState.error}
                            className="rounded-xl"
                          />
                        </FormControl>
                        <FormMessage className="text-xs text-rose-600 animate-in fade-in" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field, fieldState }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-slate-800">
                          City <span className="text-rose-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <SearchSelect
                            value={field.value}
                            onChange={field.onChange}
                            options={cityOptions}
                            placeholder={
                              selectedCountryIso
                                ? "Select city"
                                : "Select country first"
                            }
                            searchPlaceholder="Search city..."
                            disabled={!selectedCountryIso}
                            invalid={!!fieldState.error}
                            className="rounded-xl"
                          />
                        </FormControl>
                        <FormMessage className="text-xs text-rose-600 animate-in fade-in" />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Apply For */}
                <FormField
                  control={form.control}
                  name="applyFor"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-slate-800">
                        Apply For <span className="text-rose-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="e.g. Frontend Developer"
                          className={[
                            "h-11 rounded-xl bg-white shadow-sm transition",
                            "border-slate-200 focus-visible:ring-2 focus-visible:ring-[#16B9A2]/35 focus-visible:border-[#16B9A2]",
                            fieldState.error &&
                              "border-rose-500 focus-visible:ring-rose-200 focus-visible:border-rose-500",
                          ].join(" ")}
                        />
                      </FormControl>
                      <FormMessage className="text-xs text-rose-600 animate-in fade-in" />
                    </FormItem>
                  )}
                />

                {/* Salary Expectation */}
                <FormField
                  control={form.control}
                  name="salaryExpectation"
                  render={({ field, fieldState }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-slate-800">
                        Salary Expectation{" "}
                        <span className="text-rose-500">*</span>
                      </FormLabel>

                      <FormControl>
                        <div className="relative">
                          <Input
                            value={field.value}
                            placeholder="e.g. 150,000"
                            inputMode="numeric"
                            onChange={(e) => {
                              const next = formatCommaNumber(e.target.value);
                              field.onChange(next);
                              form.trigger("salaryExpectation"); // ✅ runtime
                            }}
                            className={[
                              "h-11 rounded-xl bg-white shadow-sm transition pr-16",
                              "border-slate-200 focus-visible:ring-2 focus-visible:ring-[#16B9A2]/35 focus-visible:border-[#16B9A2]",
                              fieldState.error &&
                                "border-rose-500 focus-visible:ring-rose-200 focus-visible:border-rose-500",
                            ].join(" ")}
                          />
                          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                            PKR
                          </span>
                        </div>
                      </FormControl>

                      <FormDescription className="text-xs text-slate-500">
                        Numbers only. Commas will auto-format.
                      </FormDescription>
                      <FormMessage className="text-xs text-rose-600 animate-in fade-in" />
                    </FormItem>
                  )}
                />

                {/* Resume */}
                <FormField
                  control={form.control}
                  name="resumeFiles"
                  render={() => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-slate-800">
                        Resume <span className="text-rose-500">*</span>
                      </FormLabel>

                      <div
                        className={[
                          "rounded-2xl border border-dashed p-5 transition shadow-sm",
                          dragOver
                            ? "bg-[rgba(22,185,162,0.10)] border-[rgba(22,185,162,0.70)]"
                            : "bg-white border-slate-200 hover:bg-slate-50",
                        ].join(" ")}
                        onDragEnter={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setDragOver(true);
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setDragOver(true);
                        }}
                        onDragLeave={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setDragOver(false);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setDragOver(false);
                          validateAndPick(
                            Array.from(e.dataTransfer.files || [])
                          );
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="rounded-xl p-2 text-white shadow"
                            style={{ backgroundColor: ACCENT }}
                          >
                            <UploadCloud className="h-5 w-5" />
                          </div>

                          <div className="flex-1">
                            <p className="text-sm font-semibold text-slate-800">
                              Drag & drop your resume here
                            </p>
                            <p className="text-xs text-slate-500">
                              PDF/DOC/DOCX · up to {MAX_FILE_MB}MB each
                            </p>
                          </div>

                          <Button
                            type="button"
                            className="h-10 rounded-xl px-5 text-white shadow hover:opacity-95"
                            style={{ backgroundColor: BRAND }}
                            onClick={() => fileInputRef.current?.click()}
                          >
                            Browse
                          </Button>
                        </div>

                        <input
                          ref={fileInputRef}
                          type="file"
                          className="hidden"
                          multiple
                          accept={ACCEPT_EXT.join(",")}
                          onChange={(e) => {
                            validateAndPick(Array.from(e.target.files || []));
                            e.currentTarget.value = "";
                          }}
                        />

                        <div className="mt-4 space-y-2" key={filesKey}>
                          {files.length ? (
                            files.map((f) => {
                              const key = `${f.name}-${f.size}-${f.lastModified}`;
                              return (
                                <div
                                  key={key}
                                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm"
                                >
                                  <div className="flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-slate-500" />
                                    <div className="leading-tight">
                                      <p className="text-sm font-medium text-slate-800">
                                        {f.name}
                                      </p>
                                      <p className="text-xs text-slate-500">
                                        {formatBytes(f.size)}
                                      </p>
                                    </div>
                                  </div>

                                  <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => removeFile(key)}
                                    aria-label="Remove file"
                                    className="rounded-xl hover:bg-rose-50 hover:text-rose-600"
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                </div>
                              );
                            })
                          ) : (
                            <p className="text-xs text-slate-500">
                              No files selected yet.
                            </p>
                          )}
                        </div>
                      </div>

                      <FormMessage className="text-xs text-rose-600 animate-in fade-in" />
                    </FormItem>
                  )}
                />

                <div className="flex items-center justify-end gap-3 pt-1">
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={submitting}
                    className="h-11 rounded-xl px-5"
                    onClick={() => {
                      form.reset();
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                  >
                    Clear
                  </Button>

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="h-11 rounded-xl px-6 text-white shadow hover:opacity-95"
                    style={{ backgroundColor: BRAND }}
                  >
                    {submitting ? "Submitting..." : "Submit Application"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
