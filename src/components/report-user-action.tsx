"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export function ReportUserAction({
  profileId,
  profileName,
}: {
  profileId: string;
  profileName: string;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("fraud");
  const [message, setMessage] = useState("");

  function submitReport(e: React.FormEvent) {
    e.preventDefault();

    try {
      const existing = JSON.parse(
        window.localStorage.getItem("reportSubmissions") || "[]",
      );

      existing.push({
        id: `${profileId}-${Date.now()}`,
        profileId,
        profileName,
        reason,
        message,
        createdAt: new Date().toISOString(),
      });

      window.localStorage.setItem(
        "reportSubmissions",
        JSON.stringify(existing.slice(-20)),
      );
      toast.success("Report submitted for review");
      setOpen(false);
      setReason("fraud");
      setMessage("");
    } catch {
      toast.error("Could not submit report right now");
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-2"
      >
        <Flag className="h-4 w-4" />
        Report profile
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report this profile</DialogTitle>
            <DialogDescription>
              Share a brief reason and any relevant context. This helps us
              review suspicious behavior.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submitReport} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="report-reason">Reason</Label>
              <select
                title="report"
                id="report-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="fraud">Fraud</option>
                <option value="abuse">Abuse</option>
                <option value="spam">Spam</option>
                <option value="fake-profile">Fake profile</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="report-message">Details</Label>
              <Textarea
                id="report-message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what happened and why this needs review."
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Submit report</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
