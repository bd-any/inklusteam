"use client";

import { useMemo, useState } from "react";
import { Check, Search, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface SearchableMultiSelectOption {
  value: string;
  label: string;
  description?: string;
  meta?: string;
  searchText?: string;
}

export function SearchableMultiSelect({
  title,
  values,
  options,
  searchPlaceholder,
  emptyText,
  onChange,
}: {
  title: string;
  values: string[];
  options: SearchableMultiSelectOption[];
  searchPlaceholder: string;
  emptyText: string;
  onChange: (nextValues: string[]) => void;
}) {
  const [search, setSearch] = useState("");

  const filteredOptions = useMemo(() => {
    const normalized = search.trim().toLowerCase();

    if (!normalized) {
      return options;
    }

    return options.filter((option) =>
      [option.label, option.description, option.meta, option.searchText]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    );
  }, [options, search]);

  const selectedOptions = useMemo(
    () => options.filter((option) => values.includes(option.value)),
    [options, values],
  );

  function toggleValue(value: string) {
    onChange(
      values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value],
    );
  }

  return (
    <div className="space-y-3 rounded-[1.5rem] border border-border/70 bg-card/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold">{title}</p>
          <p className="text-sm text-muted-foreground">{values.length} ta tanlangan</p>
        </div>
        {values.length ? (
          <Button onClick={() => onChange([])} size="sm" type="button" variant="ghost">
            <X className="h-4 w-4" />
            Tozalash
          </Button>
        ) : null}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          onChange={(event) => setSearch(event.target.value)}
          placeholder={searchPlaceholder}
          value={search}
        />
      </div>

      {selectedOptions.length ? (
        <div className="flex flex-wrap gap-2">
          {selectedOptions.map((option) => (
            <Badge className="gap-1 rounded-full px-3 py-1" key={option.value} variant="primary">
              <span>{option.label}</span>
              <button
                aria-label={`${option.label} ni olib tashlash`}
                className="inline-flex h-4 w-4 items-center justify-center rounded-full"
                onClick={() => toggleValue(option.value)}
                type="button"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      ) : null}

      <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
        {filteredOptions.length ? (
          filteredOptions.map((option) => {
            const selected = values.includes(option.value);

            return (
              <button
                className={cn(
                  "flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left transition",
                  selected
                    ? "border-primary/25 bg-primary/8"
                    : "border-border/70 bg-background/70 hover:bg-muted/60",
                )}
                key={option.value}
                onClick={() => toggleValue(option.value)}
                type="button"
              >
                <div
                  className={cn(
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-transparent",
                  )}
                >
                  <Check className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">{option.label}</p>
                    {option.meta ? <span className="text-xs text-muted-foreground">{option.meta}</span> : null}
                  </div>
                  {option.description ? (
                    <p className="text-sm leading-6 text-muted-foreground">{option.description}</p>
                  ) : null}
                </div>
              </button>
            );
          })
        ) : (
          <div className="rounded-2xl border border-dashed border-border/70 px-4 py-6 text-sm text-muted-foreground">
            {emptyText}
          </div>
        )}
      </div>
    </div>
  );
}
