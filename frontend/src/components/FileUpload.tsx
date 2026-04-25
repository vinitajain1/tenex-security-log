import { ChangeEvent, FormEvent, useState } from 'react';

type FileUploadProps = {
  disabled?: boolean;
  isLoading: boolean;
  error?: string;
  onUpload: (file: File) => Promise<void>;
};

export function FileUpload({ disabled = false, isLoading, error, onUpload }: FileUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSelectedFile(event.target.files?.[0] ?? null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedFile) {
      return;
    }

    await onUpload(selectedFile);
  };

  return (
    <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-700">Upload</p>
          <h2 className="mt-2 text-2xl font-semibold text-zinc-950">Security log file</h2>
        </div>
        <span className="inline-flex w-fit rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-600">
          .log
        </span>
      </div>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-5 transition focus-within:border-amber-600 focus-within:ring-2 focus-within:ring-amber-100">
          <span className="block text-sm font-medium text-zinc-800">Choose a log file</span>
          <span className="mt-1 block text-sm text-zinc-500">
            {selectedFile ? selectedFile.name : 'No file selected'}
          </span>
          <input
            className="mt-4 block w-full cursor-pointer text-sm text-zinc-700 file:mr-4 file:rounded-md file:border-0 file:bg-zinc-950 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-zinc-800 disabled:cursor-not-allowed"
            type="file"
            accept=".log"
            disabled={disabled || isLoading}
            onChange={handleFileChange}
            required
          />
        </label>

        {error ? (
          <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        ) : null}

        <button
          className="h-11 w-full rounded-md bg-amber-600 px-4 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:bg-zinc-400"
          disabled={disabled || isLoading || !selectedFile}
          type="submit"
        >
          {isLoading ? 'Analyzing...' : 'Upload and analyze'}
        </button>
      </form>
    </section>
  );
}
