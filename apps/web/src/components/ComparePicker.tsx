"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type PickerOption = { slug: string; name: string; ticker: string };

/** Two dropdowns of covered projects and a Compare button that opens /compare/a-vs-b. */
export function ComparePicker({ options, initialA, initialB }: { options: PickerOption[]; initialA: string; initialB: string }) {
  const router = useRouter();
  const [a, setA] = useState(initialA);
  const [b, setB] = useState(initialB);
  const same = a === b;

  return (
    <form
      className="compare-picker"
      onSubmit={(e) => {
        e.preventDefault();
        if (!same) router.push(`/compare/${a}-vs-${b}`);
      }}
    >
      <ProjectSelect label="First project" value={a} onChange={setA} options={options} />
      <span className="compare-vs" aria-hidden>
        vs
      </span>
      <ProjectSelect label="Second project" value={b} onChange={setB} options={options} />
      <button type="submit" className="compare-go" disabled={same}>
        Compare
      </button>
      {same && <p className="compare-hint">Pick two different projects.</p>}
    </form>
  );
}

function ProjectSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: PickerOption[];
}) {
  return (
    <label className="compare-select">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.slug} value={o.slug}>
            {o.name} ({o.ticker})
          </option>
        ))}
      </select>
    </label>
  );
}
