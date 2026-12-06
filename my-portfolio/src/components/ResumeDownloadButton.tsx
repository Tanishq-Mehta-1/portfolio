"use client";

import React, { useEffect, useState } from "react";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { ResumePDF } from "./ResumePDF";
import { FileDown } from "lucide-react";

export function ResumeDownloadButton({ data }: { data: any }) {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => setIsClient(true), []);

  if (!isClient) {
    return (
      <span className="inline-flex items-center gap-2 border border-neutral-800 px-3 py-1.5 text-xs font-mono text-neutral-400">
        Loading PDF...
      </span>
    );
  }

  return (
    <PDFDownloadLink
      document={<ResumePDF data={data} />}
      fileName="Tanishq_Mehta_Resume.pdf"
      className="inline-flex items-center gap-2 bg-neutral-100 text-neutral-950 hover:bg-white px-3.5 py-1.5 text-xs font-mono font-medium transition-colors"
    >
      {({ loading }) => (
        <>
          <FileDown className="w-3.5 h-3.5" />
          {loading ? "Generating ATS PDF..." : "Resume.pdf"}
        </>
      )}
    </PDFDownloadLink>
  );
}