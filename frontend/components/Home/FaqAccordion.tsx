"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface FaqItem {
  q: string;
  a: string;
}

interface FaqAccordionProps {
  items: FaqItem[];
}

export default function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${idx}`}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50/70 sm:px-6 sm:py-5"
            >
              <span
                className={`text-base font-semibold transition-colors ${
                  isOpen ? "text-[#1447E6]" : "text-[#0F172B]"
                }`}
              >
                {item.q}
              </span>
              <ChevronDown
                data-open={isOpen}
                className="h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ease-out data-[open=true]:rotate-180 data-[open=true]:text-[#1447E6]"
              />
            </button>
            <div
              id={`faq-panel-${idx}`}
              data-open={isOpen}
              className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-250 ease-out data-[open=true]:grid-rows-[1fr]"
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600 sm:px-6">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
