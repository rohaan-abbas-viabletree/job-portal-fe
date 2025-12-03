"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";

type Option = { value: string; label: string };

export function SearchSelect({
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder = "Search...",
  disabled,
  maxHeightClass = "max-h-72",
  invalid,
  className,
}: {
  value?: string;
  onChange: (v: string) => void;
  options: Option[];
  placeholder: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  maxHeightClass?: string;
  invalid?: boolean;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            "h-11 w-full justify-between rounded-2xl bg-white shadow-sm transition",
            "border-slate-200 hover:bg-slate-50",
            "focus-visible:ring-2 focus-visible:ring-[#16B9A2]/35 focus-visible:border-[#16B9A2]",
            invalid &&
              "border-rose-500 focus-visible:ring-rose-200 focus-visible:border-rose-500",
            !selected && "text-slate-500",
            disabled && "opacity-60",
            className
          )}
        >
          <span className="truncate">{selected?.label ?? placeholder}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 opacity-60" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-[--radix-popover-trigger-width] p-0"
        align="start"
      >
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandEmpty>No result found.</CommandEmpty>

          <CommandGroup className={cn("overflow-auto", maxHeightClass)}>
            {options.map((opt) => (
              <CommandItem
                key={opt.value} // ✅ stable unique
                value={`${opt.label} ${opt.value}`}
                onSelect={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className="cursor-pointer"
              >
                <Check
                  className={cn(
                    "mr-2 h-4 w-4",
                    opt.value === value ? "opacity-100" : "opacity-0"
                  )}
                />
                <span className="truncate">{opt.label}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
