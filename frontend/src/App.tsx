import { useState } from 'react';

import { FileUpload } from './components/FileUpload';
import { Login } from './components/Login';
import { ResultsDisplay } from './components/ResultsDisplay';
import { AnalysisResult, login, uploadLogFile } from './services/api';

function App() {
  const [token, setToken] = useState<string | null>(null);
  const [loginError, setLoginError] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleLogin = async (username: string, password: string) => {
    setIsLoggingIn(true);
    setLoginError('');

    try {
      const response = await login(username, password);
      setToken(response.token);
    } catch (error) {
      setToken(null);
      setLoginError(error instanceof Error ? error.message : 'Unable to sign in.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    setUploadError('');

    try {
      const result = await uploadLogFile(file, token ?? undefined);
      setAnalysisResult(result);
    } catch (error) {
      setAnalysisResult(null);
      setUploadError(error instanceof Error ? error.message : 'Unable to analyze the file.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-100 text-zinc-950">
      <section className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-teal-700">
              Tenex Security Log
            </p>
          </div>
          <div className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 shadow-sm">
            {token ? 'Authenticated' : 'Sign in required'}
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-2">
          <Login isLoading={isLoggingIn} error={loginError} onSubmit={handleLogin} />
          <FileUpload
            disabled={!token}
            isLoading={isUploading}
            error={uploadError || (!token ? 'Sign in before uploading a log file.' : undefined)}
            onUpload={handleUpload}
          />
          <ResultsDisplay result={analysisResult} isLoading={isUploading} />
        </div>
      </section>
    </main>
  );
}

export default App;
