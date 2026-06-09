"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useSession } from "@/context/SessionContext";

function generateUserId(): string {
  return `user-${Math.random().toString(36).slice(2, 10)}`;
}

export function SessionSetup() {
  const { userId, hydrated, setUserId } = useSession();
  const [input, setInput] = useState("");

  if (!hydrated || userId) return null;

  const handleConfirm = (id: string) => {
    if (!id.trim()) return;
    setUserId(id.trim());
    window.location.reload();
  };

  return (
    <Dialog open={true}>
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Set Up Your Session</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <p className="text-sm text-muted-foreground">
            Enter a user ID to track your progress, or generate one automatically.
          </p>
          <Button className="w-full" onClick={() => handleConfirm(generateUserId())}>
            Generate User ID
          </Button>
          <div className="flex items-center gap-2">
            <div className="flex-1 border-t" />
            <span className="text-xs text-muted-foreground">or enter manually</span>
            <div className="flex-1 border-t" />
          </div>
          <input
            type="text"
            className="w-full rounded-md border px-3 py-2 text-sm"
            placeholder="my-user-id"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleConfirm(input)}
          />
          <Button
            variant="outline"
            className="w-full"
            onClick={() => handleConfirm(input)}
            disabled={!input.trim()}
          >
            Confirm
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
