import { AlertCircle } from "lucide-react";

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-rose-800">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="flex-1">
          <p className="font-medium">出现了一点问题</p>
          <p className="mt-1 text-sm leading-6">{message}</p>
          {onRetry && (
            <button className="mt-3 text-sm font-medium underline underline-offset-4" onClick={onRetry}>
              重试
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
