"use client";

import { useState } from "react";
import { ThinkingEffort, type ThinkingEffortModel, type ThinkingEffortValue } from "@/registry/ui/thinking-effort";

const MODELS: ThinkingEffortModel[] = [
  {
    id: "gpt-6",
    name: "GPT-6",
    efforts: [
      { value: "instant", label: "Instant" },
      { value: "medium", label: "Medium" },
      { value: "high", label: "High" },
      { value: "xhigh", label: "Extra High" },
      { value: "pro", label: "Pro" },
    ],
    defaultEffort: "medium",
  },
  {
    id: "gpt-5.6-sol",
    name: "GPT-5.6 Sol",
    efforts: [
      { value: "instant", label: "Instant" },
      { value: "medium", label: "Medium" },
      { value: "high", label: "High" },
      { value: "xhigh", label: "Extra High" },
      { value: "pro", label: "Pro" },
    ],
    defaultEffort: "medium",
  },
];

export default function ThinkingEffortDemo() {
  const [value, setValue] = useState<ThinkingEffortValue>({ model: "gpt-6" });
  return <ThinkingEffort models={MODELS} value={value} onValueChange={setValue} defaultModelId="gpt-6" />;
}
