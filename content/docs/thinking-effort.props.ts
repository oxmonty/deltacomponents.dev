import type { PropDef } from "@/lib/docs/props-table";

export const thinkingEffortProps: PropDef[] = [
  { name: "models", type: "readonly ThinkingEffortModel[]", description: "Lists the available models and each model's caller-defined effort options." },
  { name: "value", type: "ThinkingEffortValue", description: "Sets the selected model and optional effort." },
  { name: "onValueChange", type: "(value: ThinkingEffortValue) => void", description: "Receives the new selection when the model or effort changes." },
  { name: "defaultModelId", type: "string", description: "Moves the default model to the top of the picker and marks it as the default." },
  { name: "disabled", type: "boolean", default: "false", description: "Disables opening the selector and changing its selection." },
  { name: "ref", type: "React.Ref<HTMLButtonElement>", description: "References the trigger button." },
  { name: "className", type: "string", description: "Adds classes to the trigger button." },
];

export const thinkingEffortValueProps: PropDef[] = [
  { name: "model", type: "string", description: "Identifies the selected model." },
  { name: "effort", type: "string", description: "Identifies the selected effort, or is omitted to use the model default; unavailable values also fall back to that default." },
];

export const thinkingEffortModelProps: PropDef[] = [
  { name: "id", type: "string", description: "Unique stable identifier used in the selected value." },
  { name: "name", type: "string", description: "Label shown for the model." },
  { name: "description", type: "string", description: "Optional supporting text shown with the model." },
  { name: "efforts", type: "readonly { value: string; label: string }[]", description: "Optional effort options with unique values, ordered from least to most effort." },
  { name: "defaultEffort", type: "string", description: "Effort used when none is selected; the first option is used if this value is omitted or unavailable." },
];
