import { useState } from "react";
import { Button } from "./Button";

export function CollapsibleText({ text, maxLength = 360 }: { text?: string | null; maxLength?: number }) {
  const [expanded, setExpanded] = useState(false);
  if (!text) return <p className="text-sm text-slate-500">暂无内容</p>;
  const shouldCollapse = text.length > maxLength;
  const visible = shouldCollapse && !expanded ? `${text.slice(0, maxLength)}...` : text;

  return (
    <div>
      <div className="whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm leading-7 text-slate-700">{visible}</div>
      {shouldCollapse && (
        <Button className="mt-3" variant="ghost" onClick={() => setExpanded((value) => !value)}>
          {expanded ? "收起" : "展开全部"}
        </Button>
      )}
    </div>
  );
}
