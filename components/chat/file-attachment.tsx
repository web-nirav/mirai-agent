"use client";

import { FileText, X } from "lucide-react";

import { Button } from "@/components/ui/button";

type FileAttachmentProps = {
  file: File;
  onRemove: () => void;
};

export function FileAttachment({
  file,
  onRemove,
}: FileAttachmentProps) {
  return (
    <div className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2">
      <FileText className="size-4 shrink-0 text-muted-foreground" />

      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium">
          {file.name}
        </p>

        <p className="text-[10px] text-muted-foreground">
          {formatFileSize(file.size)}
        </p>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-6"
        onClick={onRemove}
        aria-label={`Remove ${file.name}`}
      >
        <X className="size-3.5" />
      </Button>
    </div>
  );
}

function formatFileSize(size: number) {
  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}