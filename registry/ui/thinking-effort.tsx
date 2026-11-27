"use client";

import { Popover } from "@base-ui/react/popover";
import { Slider } from "@base-ui/react/slider";
import { useIcon } from "@/registry/lib/icon-context";
import { cn } from "@/registry/lib/utils";
import { fontWeights } from "@/registry/lib/font-weight";
import { forwardRef, useCallback, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Button } from "@/registry/ui/button";

export interface ThinkingEffortModel {
  id: string;
  name: string;
  description?: string;
  /** Ordered from least to most effort; values and labels belong to your app. */
  efforts?: readonly { value: string; label: string }[];
  /** Falls back to the first effort when omitted or unavailable. */
  defaultEffort?: string;
}

export interface ThinkingEffortValue {
  model: string;
  /** Omit to use the selected model's default. */
  effort?: string;
}

export interface ThinkingEffortProps {
  models: readonly ThinkingEffortModel[];
  value: ThinkingEffortValue;
  onValueChange: (value: ThinkingEffortValue) => void;
  defaultModelId?: string;
  disabled?: boolean;
  className?: string;
}

export const ThinkingEffort = forwardRef<HTMLButtonElement, ThinkingEffortProps>(function ThinkingEffort({
  models, value, onValueChange, defaultModelId, disabled = false, className,
}, ref) {
  const CheckIcon = useIcon("check");
  const ChevronDownIcon = useIcon("chevron-down");
  const ChevronRightIcon = useIcon("chevron-right");
  const [open, setOpen] = useState(false);
  const [showModels, setShowModels] = useState(false);
  const [pickerSide, setPickerSide] = useState<"top" | "bottom">();
  const [popupHeight, setPopupHeight] = useState<number>();
  const popupRef = useRef<HTMLDivElement>(null);
  const measureView = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const measure = () => {
      const height = node.offsetHeight;
      if (height > 0) setPopupHeight(height);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const measureTrigger = useCallback((node: HTMLSpanElement | null) => {
    if (!node) return;
    const labels = Array.from(node.children) as HTMLElement[];
    const measure = () => {
      for (const label of labels) {
        node.style.setProperty(`--thinking-effort-${label.dataset.label}-width`, `${label.offsetWidth}px`);
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    labels.forEach(label => observer.observe(label));
    return () => observer.disconnect();
  }, []);

  function openModels() {
    // Preserve the resolved side, including an initial flip near the viewport edge.
    setPickerSide(popupRef.current?.dataset.side === "top" ? "top" : "bottom");
    setShowModels(true);
  }
  const thumbRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ left: number; width: number; inset: number; offset: number; rtl: boolean } | null>(null);

  function moveThumb(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const x = Math.max(drag.inset, Math.min(drag.width - drag.inset, event.clientX - drag.left - drag.offset));
    // Keep pointer motion out of React; Base UI still owns the discrete effort value.
    event.currentTarget.style.setProperty("--thinking-effort-pointer-position", `${drag.rtl ? drag.width - x : x}px`);
  }

  function pressThumb(event: PointerEvent<HTMLDivElement>) {
    if (disabled || event.button !== 0 || !event.isPrimary) return;
    const control = event.currentTarget.getBoundingClientRect();
    const thumb = thumbRef.current?.getBoundingClientRect();
    if (!thumb || !control.width) return;
    dragRef.current = {
      left: control.left, width: control.width, inset: thumb.width / 2,
      offset: thumbRef.current?.contains(event.target as Node) ? event.clientX - thumb.left - thumb.width / 2 : 0,
      rtl: getComputedStyle(event.currentTarget).direction === "rtl",
    };
    event.currentTarget.dataset.pointerHeld = "";
    moveThumb(event);
  }

  function releaseThumb(event: PointerEvent<HTMLDivElement>) {
    dragRef.current = null;
    delete event.currentTarget.dataset.pointerHeld;
  }
  const defaultModel = models.find(model => model.id === defaultModelId);
  const orderedModels = defaultModel ? [defaultModel, ...models.filter(model => model.id !== defaultModel.id)] : models;
  const selected = models.find(model => model.id === value.model);
  const efforts = selected?.efforts ?? [];
  const requestedEffort = value.effort ?? selected?.defaultEffort;
  const defaultIndex = Math.max(0, efforts.findIndex(effort => effort.value === selected?.defaultEffort));
  const requestedIndex = efforts.findIndex(effort => effort.value === requestedEffort);
  const index = requestedIndex < 0 ? defaultIndex : requestedIndex;
  const name = selected?.name ?? (value.model ? "Model unavailable" : "Choose a model");
  const effortLabel = efforts[index]?.label;
  const label = `${name}${effortLabel ? ` ${effortLabel}` : ""}`;

  function selectEffort(next: number | readonly number[]) {
    const effort = efforts[typeof next === "number" ? next : next[0]];
    if (effort && !disabled) onValueChange({ model: value.model, effort: effort.value });
  }

  return <Popover.Root open={open} onOpenChange={open => {
    setOpen(open);
    if (open) {
      setShowModels(false);
      setPickerSide(undefined);
      setPopupHeight(undefined);
    }
  }}>
    <Popover.Trigger ref={ref} disabled={disabled} title="Select model" aria-label={`Model: ${label}`}
      render={<Button variant="ghost" size="lg" trailingIcon={ChevronDownIcon} className={cn("group/thinking-effort max-w-[min(65vw,22rem)] rounded-full", className)} />}>
      <span ref={measureTrigger} className="thinking-effort-trigger-label" data-open={open} aria-hidden="true">
        <span data-label="selected">
          <span className="inline-grid text-foreground" style={{
            "--thinking-effort-title-rest": fontWeights.medium,
            "--thinking-effort-title-rest-dark": fontWeights.normal,
            // Match the sidebar: keep optical size fixed so heavier text does not shrink.
            "--thinking-effort-title-active": "'wght' 550, 'opsz' 14",
          } as CSSProperties}>
            <span aria-hidden="true" className="invisible col-start-1 row-start-1 [font-variation-settings:var(--thinking-effort-title-active)]">{name}</span>
            <span className="col-start-1 row-start-1 transition-[font-variation-settings] duration-(--motion-fast) [font-variation-settings:var(--thinking-effort-title-rest)] dark:[font-variation-settings:var(--thinking-effort-title-rest-dark)] group-[:enabled:hover]/thinking-effort:[font-variation-settings:var(--thinking-effort-title-active)]">{name}</span>
          </span>
          {effortLabel && <span className="ml-1 text-muted-foreground">{effortLabel}</span>}
        </span>
        <span data-label="expanded">{efforts.length ? "Thinking effort" : "Select model"}</span>
      </span>
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner side={pickerSide ?? "bottom"} align="end" sideOffset={4}
        collisionAvoidance={{ side: pickerSide ? "none" : "flip", align: "shift", fallbackAxisSide: "none" }} className="z-50">
        <Popover.Popup ref={popupRef} style={{ height: popupHeight }} className="thinking-effort-popup w-[254px] max-w-[calc(100vw-1rem)] overflow-hidden rounded-2xl bg-popover/90 text-popover-foreground backdrop-blur-sm outline-none">
          <Popover.Title className="sr-only">Model and reasoning effort</Popover.Title>
          <div ref={measureView}>
          {showModels ? <div key="models" className="thinking-effort-view" data-view="models">
            <div className="thin-scrollbar flex max-h-[min(20rem,var(--available-height))] flex-col overflow-y-auto overscroll-contain p-1 [scrollbar-gutter:auto]" role="group" aria-label="Available models">
            <h3 className="sr-only">Select model</h3>
              {orderedModels.map((model, position) => <div key={model.id}>
                <Button type="button" disabled={disabled} variant="ghost" size="lg" autoFocus={position === 0} trailingIcon={model.id === value.model ? CheckIcon : undefined} aria-label={`${model.name}${model.id === defaultModelId ? ", default" : ""}`} aria-pressed={model.id === value.model}
                  onClick={() => { onValueChange({ model: model.id }); setShowModels(false); }}
                  className="h-auto min-h-9 w-full gap-2 rounded-xl px-3 py-2 text-left font-normal [&>span:last-child]:w-full [&>span:last-child]:justify-between [&_svg]:shrink-0">
                  <span className="flex min-w-0 flex-col gap-0.5 whitespace-normal">
                    <span>{model.name}</span>
                    {(model.description || model.id === defaultModelId) && <span className="text-xs font-normal text-muted-foreground">{model.description ?? "Default for everyday work"}</span>}
                  </span>
                </Button>
                {defaultModel && position === 0 && orderedModels.length > 1 && <hr className="my-1 border-border" />}
              </div>)}
              {models.length === 0 && <p className="px-2 py-3 text-xs text-muted-foreground">No models available</p>}
            </div>
          </div> : <div key="effort" className="thinking-effort-view p-1" data-view="effort">
            <Button type="button" disabled={disabled} variant="ghost" size="lg" autoFocus trailingIcon={ChevronRightIcon} onClick={openModels} aria-label="Choose model"
              className="mx-auto flex max-w-full gap-1 rounded-lg">
              <span className="truncate">{effortLabel || name}</span>
            </Button>
            {efforts.length > 1 ? <Slider.Root value={index} min={0} max={efforts.length - 1} step={1} onValueChange={selectEffort} disabled={disabled} thumbAlignment="edge" className="thinking-effort-slider mt-1 px-2">
              <Slider.Control
                style={{ "--thinking-effort-step-position": `calc(0.875rem + (100% - 1.75rem) * ${index / (efforts.length - 1)})` } as CSSProperties}
                onPointerDown={pressThumb} onPointerMove={moveThumb}
                onPointerUp={releaseThumb} onPointerCancel={releaseThumb} onLostPointerCapture={releaseThumb}
                className="thinking-effort-slider-control relative flex h-9 w-full touch-none items-center select-none">
                <Slider.Track className="relative h-6 w-full rounded-full bg-muted ring-1 ring-inset ring-border">
                  <span aria-hidden="true" className="thinking-effort-slider-fill absolute inset-y-0 start-0 rounded-s-[12px] bg-[var(--focus-ring)]" />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 inset-x-3.5 flex items-center justify-between">
                    {efforts.map((effort, step) => <span key={effort.value} data-selected={step <= index || undefined} className="thinking-effort-slider-dot size-1 rounded-full bg-foreground/25" />)}
                  </span>
                </Slider.Track>
                <Slider.Thumb ref={thumbRef}
                  // Inline logical position survives CSS builds that rewrite logical properties.
                  style={{ insetInlineStart: "var(--thinking-effort-position)" }}
                  aria-label="Reasoning effort" getAriaValueText={(_, value) => efforts[value]?.label ?? "Auto"}
                  className="thinking-effort-slider-thumb block size-7 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]">
                  <span aria-hidden="true" className="thinking-effort-slider-thumb-surface pointer-events-none absolute inset-0 rounded-full bg-background shadow-sm ring-1 ring-border dark:bg-foreground" />
                </Slider.Thumb>
              </Slider.Control>
            </Slider.Root> : <p className="px-1 pt-3 pb-1 text-xs text-muted-foreground">{efforts.length ? "This model uses its default thinking effort." : "This model does not expose thinking effort controls."}</p>}
            {value.effort !== undefined && <Button type="button" disabled={disabled} variant="ghost" size="sm" onClick={() => onValueChange({ model: value.model })} className="mt-1">Use model default</Button>}
          </div>}
          </div>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>;
});

ThinkingEffort.displayName = "ThinkingEffort";
