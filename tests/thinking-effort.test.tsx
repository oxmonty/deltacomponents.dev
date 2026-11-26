import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ThinkingEffort, type ThinkingEffortModel } from "@/registry/ui/thinking-effort";

const models: ThinkingEffortModel[] = [{
  id: "custom", name: "Custom model", defaultEffort: "deep",
  efforts: [{ value: "quick", label: "Quick answer" }, { value: "deep", label: "Think deeply" }],
}];

function render(model = "custom", effort?: string, disabled = false, options = models) {
  return renderToStaticMarkup(<ThinkingEffort models={options} value={{ model, effort }} onValueChange={() => {}} disabled={disabled} />);
}

describe("ThinkingEffort", () => {
  it("announces caller-defined labels and resolves omitted or stale effort to the model default", () => {
    expect(render()).toContain('aria-label="Model: Custom model Think deeply"');
    expect(render("custom", "quick")).toContain('aria-label="Model: Custom model Quick answer"');
    expect(render("custom", "removed")).toContain('aria-label="Model: Custom model Think deeply"');
  });

  it("falls back to the first option when a default is unavailable", () => {
    expect(render("custom", undefined, false, [{ ...models[0], defaultEffort: "removed" }]))
      .toContain('aria-label="Model: Custom model Quick answer"');
  });

  it("handles unavailable models, no selection, and models without effort controls", () => {
    expect(render("removed")).toContain('aria-label="Model: Model unavailable"');
    expect(render("")).toContain('aria-label="Model: Choose a model"');
    expect(render("plain", undefined, false, [{ id: "plain", name: "Plain" }]))
      .toContain('aria-label="Model: Plain"');
  });

  it("disables the trigger when requested", () => {
    expect(render("custom", undefined, true)).toContain('disabled=""');
  });
});
