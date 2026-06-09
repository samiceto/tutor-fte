"use client";

import { Fragment, useState } from "react";
import { ChevronDown, Receipt } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { UsageResponse } from "@/lib/types";

interface UsageTableProps {
  usage: UsageResponse;
}

export function UsageTable({ usage }: UsageTableProps) {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card ring-1 ring-foreground/[0.03]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Receipt className="size-4 text-primary" aria-hidden="true" />
          Call History
        </h2>
        <p className="text-xs text-muted-foreground">
          User <span className="font-medium text-foreground">{usage.user_id}</span>
        </p>
      </div>

      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-12">#</TableHead>
            <TableHead>Feature</TableHead>
            <TableHead className="text-right">Prompt</TableHead>
            <TableHead className="text-right">Completion</TableHead>
            <TableHead className="text-right">Cost</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {usage.records.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={7} className="py-12 text-center text-sm text-muted-foreground">
                No AI usage records yet.
              </TableCell>
            </TableRow>
          )}
          {usage.records.map((record) => {
            const isOpen = expanded === record.id;
            return (
              <Fragment key={record.id}>
                <TableRow
                  className="cursor-pointer"
                  onClick={() => setExpanded(isOpen ? null : record.id)}
                >
                  <TableCell className="text-muted-foreground tabular-nums">{record.id}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        record.feature === "assessments"
                          ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                          : "border-sky-200 bg-sky-50 text-sky-700"
                      }
                    >
                      {record.feature.replace("_", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{record.prompt_tokens}</TableCell>
                  <TableCell className="text-right tabular-nums">{record.completion_tokens}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">
                    ${record.estimated_cost_usd.toFixed(4)}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(record.created_at).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <ChevronDown
                      className={cn(
                        "size-4 text-muted-foreground transition-transform",
                        isOpen && "rotate-180"
                      )}
                      aria-hidden="true"
                    />
                  </TableCell>
                </TableRow>
                {isOpen && (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={7} className="bg-muted/40 px-6 py-3">
                      <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs sm:grid-cols-4">
                        <div>
                          <dt className="text-muted-foreground">Feature</dt>
                          <dd className="font-medium capitalize text-foreground">
                            {record.feature.replace("_", " ")}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Prompt tokens</dt>
                          <dd className="font-medium tabular-nums text-foreground">{record.prompt_tokens}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Completion tokens</dt>
                          <dd className="font-medium tabular-nums text-foreground">{record.completion_tokens}</dd>
                        </div>
                        <div>
                          <dt className="text-muted-foreground">Exact cost</dt>
                          <dd className="font-medium tabular-nums text-foreground">
                            ${record.estimated_cost_usd.toFixed(6)}
                          </dd>
                        </div>
                      </dl>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
