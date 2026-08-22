"use client";

import * as React from "react";
import { UploadCloud, FileCheck2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  onFileSelected: (file: File) => void;
  currentFileName?: string;
  disabled?: boolean;
}

const ACCEPTED_TYPES = ["image/heic", "image/png", "image/jpeg", "application/pdf"];

/** 書類アップロード画面共通のドラッグ&ドロップ領域。E_105_004準拠の対応形式チェックを行う。 */
export function Dropzone({ onFileSelected, currentFileName, disabled }: Props) {
  const [dragOver, setDragOver] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    const extOk = /\.(heic|png|jpe?g|pdf)$/i.test(file.name);
    if (!extOk) {
      alert("アップロードしたファイルタイプは、システム対応していません。heic/png/jpg/jpeg/pdfしか対応できません。（E_105_004）");
      return;
    }
    onFileSelected(file);
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border-strong bg-surface-muted p-8 text-center transition-colors",
        dragOver && "border-primary bg-accent",
        disabled && "pointer-events-none opacity-50"
      )}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
      }}
    >
      {currentFileName ? (
        <>
          <FileCheck2 className="h-8 w-8 text-[var(--success)]" />
          <p className="text-sm font-medium">{currentFileName}</p>
          <p className="text-xs text-muted-foreground">クリックまたはドラッグ&ドロップで再アップロード（既存データは上書きされます）</p>
        </>
      ) : (
        <>
          <UploadCloud className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm font-medium">ファイルをドラッグ&ドロップ、またはクリックして選択</p>
          <p className="text-xs text-muted-foreground">対応形式: heic / png / jpg / jpeg / pdf</p>
        </>
      )}
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept={ACCEPTED_TYPES.join(",")}
        onChange={(e) => handleFiles(e.target.files)}
      />
      <button
        type="button"
        className="mt-1 text-xs font-medium text-primary underline"
        onClick={() => inputRef.current?.click()}
      >
        ファイルを選択
      </button>
    </div>
  );
}
