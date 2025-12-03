"use client";

import dynamic from "next/dynamic";

const CandidateApplyForm = dynamic(() => import("./CandidateApplyForm"), {
  ssr: false,
});

export default function CandidateApplyFormClient() {
  return <CandidateApplyForm />;
}
