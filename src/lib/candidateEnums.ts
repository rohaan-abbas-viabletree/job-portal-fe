import {
  Enum_Candidate_Availability,
  Enum_Candidate_Experience,
  Enum_Candidate_Gender,
  Enum_Candidate_Jobtype,
} from "@/gql/graphql";

export const GENDER = ["Male", "Female"] as const;
export type GenderUi = (typeof GENDER)[number];

export const EXPERIENCE = [
  "months_0_6",
  "months_6_11",
  "years_1_2",
  "years_2_3",
  "years_3_5",
  "years_5_10",
  "years_10_plus",
] as const;
export type ExperienceUi = (typeof EXPERIENCE)[number];

export const AVAILABILITY = [
  "less_than_1_month",
  "one_month",
  "two_months",
  "more_than_2_months",
] as const;
export type AvailabilityUi = (typeof AVAILABILITY)[number];

export const JOB_TYPE = ["full_time", "part_time", "contract"] as const;
export type JobTypeUi = (typeof JOB_TYPE)[number];

// ✅ pretty labels (UI)
export const EXPERIENCE_OPTIONS: { value: ExperienceUi; label: string }[] = [
  { value: "months_0_6", label: "0–6 months" },
  { value: "months_6_11", label: "6–11 months" },
  { value: "years_1_2", label: "1–2 years" },
  { value: "years_2_3", label: "2–3 years" },
  { value: "years_3_5", label: "3–5 years" },
  { value: "years_5_10", label: "5–10 years" },
  { value: "years_10_plus", label: "10+ years" },
];

export const AVAILABILITY_OPTIONS: { value: AvailabilityUi; label: string }[] =
  [
    { value: "less_than_1_month", label: "Less than 1 month" },
    { value: "one_month", label: "1 month" },
    { value: "two_months", label: "2 months" },
    { value: "more_than_2_months", label: "More than 2 months" },
  ];

export const JOB_TYPE_OPTIONS: { value: JobTypeUi; label: string }[] = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "contract", label: "Contract" },
];

// ✅ UI -> GraphQL enums (DON'T change casing)
export const mapGenderToApi = (v: GenderUi): Enum_Candidate_Gender =>
  v === "Male" ? Enum_Candidate_Gender.Male : Enum_Candidate_Gender.Female;

export const mapExperienceToApi = (
  v: ExperienceUi
): Enum_Candidate_Experience => v as unknown as Enum_Candidate_Experience;

export const mapAvailabilityToApi = (
  v: AvailabilityUi
): Enum_Candidate_Availability => v as unknown as Enum_Candidate_Availability;

export const mapJobTypeToApi = (v: JobTypeUi): Enum_Candidate_Jobtype =>
  v as unknown as Enum_Candidate_Jobtype;
