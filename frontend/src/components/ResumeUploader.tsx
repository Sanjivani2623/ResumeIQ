import { useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { FileText, Trash2, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatBytes, MAX_FILE_BYTES } from "@/lib/utils";

/** Client-side check for usability only; the backend remains the authority. */
export function validatePdf(file: File): string | null {
  const hasPdfExtension = file.name.toLowerCase().endsWith(".pdf");
  const mimeOk = file.type === "" || file.type === "application/pdf";
  if (!hasPdfExtension || !mimeOk) return "Only PDF files are supported.";
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_FILE_BYTES) {
    return `This file is ${formatBytes(file.size)}. The maximum size is 5 MB.`;
  }
  return null;
}

interface ResumeUploaderProps {
  file: File | null;
  onChange: (file: File | null) => void;
  error?: string | null;
  onError: (message: string | null) => void;
  disabled?: boolean;
}

export function ResumeUploader({ file, onChange, error, onError, disabled }: ResumeUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function accept(candidate: File | undefined) {
    if (!candidate) return;
    const problem = validatePdf(candidate);
    if (problem) {
      onChange(null);
      onError(problem);
      return;
    }
    onError(null);
    onChange(candidate);
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    if (e.dataTransfer.files.length > 1) {
      onChange(null);
      onError("Please upload a single PDF file.");
      return;
    }
    accept(e.dataTransfer.files[0]);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  }

  function remove() {
    onChange(null);
    onError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  const errorId = "resume-upload-error";

  return (
    <div>
      <input
        ref={inputRef}
        id="resume-file"
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        tabIndex={-1}
        disabled={disabled}
        onChange={(e) => {
          accept(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {file ? (
        <div className="flex items-center gap-4 rounded-xl border border-brand-200 bg-brand-50/50 p-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
            <FileText aria-hidden="true" className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink" title={file.name}>
              {file.name}
            </p>
            <p className="text-xs text-muted">{formatBytes(file.size)} - PDF</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => inputRef.current?.click()} disabled={disabled}>
            Replace
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={remove}
            disabled={disabled}
            aria-label={`Remove ${file.name}`}
          >
            <Trash2 />
          </Button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label="Upload resume PDF. Press Enter to browse files."
          aria-describedby={error ? errorId : undefined}
          aria-disabled={disabled}
          onClick={() => !disabled && inputRef.current?.click()}
          onKeyDown={onKeyDown}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
            dragging ? "border-brand-500 bg-brand-50" : "border-border bg-slate-50/60 hover:border-brand-200 hover:bg-brand-50/40",
            error && "border-danger-600/50 bg-danger-50/40",
            disabled && "cursor-not-allowed opacity-60",
          )}
        >
          <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-brand-100 text-brand-600">
            <UploadCloud aria-hidden="true" className="size-6" />
          </div>
          <p className="text-sm font-medium text-ink">
            <span className="text-brand-600">Click to browse</span> or drag and drop your resume
          </p>
          <p className="mt-1 text-xs text-muted">PDF only, up to 5 MB</p>
        </div>
      )}

      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm text-danger-600">
          {error}
        </p>
      )}
    </div>
  );
}
