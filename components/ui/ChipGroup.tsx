"use client";

type Option<T extends string | number> = { value: T; label: string };

/**
 * A row of chips where one is selected. One implementation of the markup and
 * its semantics for every picker on the site.
 */
export function ChipGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
  variant = "page",
  mono = false,
}: {
  /** What the group chooses, for assistive technology. */
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  /**
   * "terminal" chips sit on the always-dark terminal surface. "segmented" is
   * the compact form: the options share one box.
   */
  variant?: "page" | "terminal" | "segmented";
  mono?: boolean;
}) {
  const chip = {
    page: "pm-chip",
    terminal: "pm-tchip",
    segmented: "pm-seg-btn",
  }[variant];
  return (
    <div
      role="group"
      aria-label={label}
      className={variant === "segmented" ? "pm-seg" : "flex flex-wrap gap-2"}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={mono ? `${chip} font-mono` : chip}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
