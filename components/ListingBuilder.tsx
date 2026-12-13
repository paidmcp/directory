"use client";

import { useState, useSyncExternalStore } from "react";
import { CopyButton } from "@/components/CopyButton";
import { McpCard } from "@/components/McpCard";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { toCard } from "@/lib/card";
import type { Chain } from "@/lib/chains";
import { CHECK_COMMAND } from "@/lib/content/submit";
import {
  draftListing,
  draftProblems,
  exampleForm,
  type ListingForm,
} from "@/lib/listing";
import { GITHUB } from "@/lib/site";

type TextField = Exclude<keyof ListingForm, "chains" | "payTo">;

const noSubscription = () => () => {};
const todayIso = () => new Date().toISOString().slice(0, 10);

/**
 * Today's date for `addedAt`. The page is built ahead of time, so the server
 * render uses the build date and the browser swaps in the real one.
 */
function useToday(buildDate: string): string {
  return useSyncExternalStore(noSubscription, todayIso, () => buildDate);
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  mono = false,
  inputMode,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "url";
  mono?: boolean;
  inputMode?: "decimal";
}) {
  return (
    <div className="pm-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        className={mono ? "font-mono text-13" : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        spellCheck={false}
        autoComplete="off"
      />
    </div>
  );
}

/**
 * Builds a directory.json entry in the browser and checks it with the same
 * rules CI uses (lib/listing-rules.mjs). Nothing is sent anywhere.
 */
export function ListingBuilder({
  chains,
  buildDate,
}: {
  chains: Chain[];
  buildDate: string;
}) {
  const [form, setForm] = useState(exampleForm);
  const today = useToday(buildDate);

  const field = (key: TextField, label: string, mono = false) => ({
    id: `listing-${key}`,
    label,
    mono,
    value: form[key],
    onChange: (value: string) =>
      setForm((current) => ({ ...current, [key]: value })),
  });
  const setPayTo = (chain: string, address: string) =>
    setForm((current) => ({
      ...current,
      payTo: { ...current.payTo, [chain]: address },
    }));
  const toggleChain = (id: string) =>
    setForm((current) => ({
      ...current,
      // Kept in chains.json order, whatever order they were picked in.
      chains: chains
        .map((chain) => chain.id)
        .filter((chainId) =>
          chainId === id
            ? !current.chains.includes(id)
            : current.chains.includes(chainId),
        ),
    }));

  const draft = draftListing(form, today);
  const problems = draftProblems(
    draft,
    chains.map((chain) => chain.id),
    today,
  );
  const entry = JSON.stringify(draft, null, 2);

  return (
    <div className="pm-wrap flex flex-wrap items-start gap-x-12 gap-y-8">
      <form
        className="pm-card flex min-w-0 flex-[1_1_460px] flex-col gap-4.5 p-6"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="flex flex-col gap-1.5">
          <h2 className="pm-h3 text-xl">1. Describe your server</h2>
          <p className="text-sm text-muted">
            Nothing is sent anywhere. This only builds the entry for you to
            copy.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field {...field("name", "Name")} />
          <Field {...field("author", "Author or team")} />
        </div>
        <Field {...field("tagline", "Tagline, one line")} />
        <Field
          {...field(
            "endpoint",
            "Endpoint (HTTPS base URL, without /mcp)",
            true,
          )}
          type="url"
        />
        <Field {...field("github", "GitHub repository", true)} type="url" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field {...field("tool", "First paid tool", true)} />
          <Field
            {...field("price", "Price per call, in US dollars", true)}
            inputMode="decimal"
          />
        </div>
        <Field {...field("tags", "Tags, comma separated")} />
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-13 font-medium text-muted">
            Chains you accept payment on
          </legend>
          <div className="flex flex-wrap gap-2">
            {chains.map((chain) => (
              <button
                key={chain.id}
                type="button"
                className="pm-chip"
                aria-pressed={form.chains.includes(chain.id)}
                onClick={() => toggleChain(chain.id)}
              >
                {chain.label} · {chain.token}
              </button>
            ))}
          </div>
        </fieldset>
        {form.chains.length > 0 ? (
          <fieldset className="flex flex-col gap-4">
            <legend className="mb-2 text-13 font-medium text-muted">
              Seller wallet per chain (payTo), optional and recommended
            </legend>
            {chains
              .filter((chain) => form.chains.includes(chain.id))
              .map((chain) => (
                <Field
                  key={chain.id}
                  id={`listing-payto-${chain.id}`}
                  label={`${chain.label} wallet that receives payments`}
                  mono
                  value={form.payTo[chain.id] ?? ""}
                  onChange={(value) => setPayTo(chain.id, value)}
                />
              ))}
          </fieldset>
        ) : null}
      </form>

      <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <h2 className="pm-h3 text-xl">2. Check it and copy the entry</h2>
          <p className="text-sm text-muted">
            This is how your listing will look in the directory.
          </p>
        </div>

        <McpCard card={toCard(draft)} preview />

        <div aria-live="polite" className="flex flex-col gap-2.5 text-sm">
          {problems.length === 0 ? (
            <p className="flex items-center gap-3 text-muted">
              <span className="pm-badge pm-badge-live">OK</span>
              Passes the listing rules CI checks.
            </p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {problems.map((problem) => (
                <li key={problem} className="flex items-start gap-3 text-muted">
                  <span className="pm-badge pm-badge-warn flex-none">Fix</span>
                  <span className="min-w-0 break-words">{problem}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <pre className="pm-code">{entry}</pre>
        <div className="flex flex-wrap gap-x-3 gap-y-2.5">
          <CopyButton
            text={entry}
            label="Copy entry"
            className="pm-btn pm-btn-primary"
          />
          <ExternalLink href={`${GITHUB.directory}/fork`} className="pm-btn">
            Fork the directory
          </ExternalLink>
        </div>
        <p className="text-13 leading-normal text-muted">
          Then check your live endpoint before opening the pull request:
        </p>
        <pre className="pm-code whitespace-pre-wrap break-words px-3.5 py-3">
          {CHECK_COMMAND} {draft.id}
        </pre>
      </div>
    </div>
  );
}
