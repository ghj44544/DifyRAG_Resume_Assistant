export function JsonViewer({ data }: { data: unknown }) {
  if (data == null || data === "") {
    return <p className="text-sm text-slate-500">暂无 JSON 数据</p>;
  }
  return (
    <pre className="max-h-[520px] overflow-auto rounded-lg bg-slate-950 p-4 text-xs leading-6 text-slate-100">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}
