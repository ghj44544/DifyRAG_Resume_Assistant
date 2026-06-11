import { Upload } from "lucide-react";
import { ChangeEvent, useRef, useState } from "react";
import { Button } from "./Button";

interface FileUploadProps {
  onUpload: (file: File) => void;
  loading?: boolean;
  accept?: string;
  helper?: string;
  buttonText?: string;
}

export function FileUpload({
  onUpload,
  loading,
  accept = ".pdf,.docx,.txt,.md",
  helper = "支持 PDF、DOCX、TXT、MD",
  buttonText = "选择文件"
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] || null;
    setFile(selected);
  };

  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5">
      <input ref={inputRef} type="file" accept={accept} className="hidden" onChange={onChange} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-white p-3 text-cyan-700 shadow-sm">
            <Upload className="h-5 w-5" />
          </div>
          <div>
            <p className="font-medium text-slate-900">{file ? file.name : "上传文件"}</p>
            <p className="mt-1 text-xs text-slate-500">{helper}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => inputRef.current?.click()} disabled={loading}>
            {buttonText}
          </Button>
          <Button type="button" onClick={() => file && onUpload(file)} disabled={!file} loading={loading}>
            上传
          </Button>
        </div>
      </div>
    </div>
  );
}
