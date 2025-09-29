
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { Spinner } from './components/Spinner';
import { generateEmbraceImage } from './services/geminiService';

type Status = 'idle' | 'loading' | 'success' | 'error';

const App: React.FC = () => {
  const [youngerImage, setYoungerImage] = useState<File | null>(null);
  const [olderImage, setOlderImage] = useState<File | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [youngerPreview, setYoungerPreview] = useState<string | null>(null);
  const [olderPreview, setOlderPreview] = useState<string | null>(null);

  const handleYoungerImageSelect = (file: File) => {
    setYoungerImage(file);
    if (youngerPreview) URL.revokeObjectURL(youngerPreview);
    setYoungerPreview(URL.createObjectURL(file));
  };

  const handleOlderImageSelect = (file: File) => {
    setOlderImage(file);
    if (olderPreview) URL.revokeObjectURL(olderPreview);
    setOlderPreview(URL.createObjectURL(file));
  };

  const fileToBase64 = (file: File): Promise<{ data: string, mimeType: string }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const [mimeString, base64Data] = result.split(',');
        const mimeType = mimeString.match(/:(.*?);/)?.[1];
        if (base64Data && mimeType) {
            resolve({ data: base64Data, mimeType });
        } else {
            reject(new Error("Failed to parse file data."));
        }
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleGenerate = useCallback(async () => {
    if (!youngerImage || !olderImage) {
      setError("الرجاء رفع الصورتين للمتابعة.");
      return;
    }

    setStatus('loading');
    setError(null);
    setGeneratedImage(null);

    try {
      const [youngerB64, olderB64] = await Promise.all([
        fileToBase64(youngerImage),
        fileToBase64(olderImage),
      ]);

      const resultBase64 = await generateEmbraceImage(youngerB64, olderB64);
      setGeneratedImage(`data:image/png;base64,${resultBase64}`);
      setStatus('success');
    } catch (err) {
      console.error(err);
      setError("حدث خطأ أثناء إنشاء الصورة. الرجاء المحاولة مرة أخرى.");
      setStatus('error');
    }
  }, [youngerImage, olderImage]);

  const resetState = () => {
    setYoungerImage(null);
    setOlderImage(null);
    setGeneratedImage(null);
    setStatus('idle');
    setError(null);
    if(youngerPreview) URL.revokeObjectURL(youngerPreview);
    if(olderPreview) URL.revokeObjectURL(olderPreview);
    setYoungerPreview(null);
    setOlderPreview(null);
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 font-sans text-stone-800">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-indigo-800 tracking-tight">
            أحضن نفسك
          </h1>
          <p className="mt-3 text-lg text-stone-600 max-w-2xl mx-auto">
            ارفع صورة لك وأنت صغير وصورة لك وأنت كبير، ودع الذكاء الاصطناعي يدمجهما في صورة مؤثرة.
          </p>
        </header>

        <main className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-2xl shadow-indigo-200/50 p-6 sm:p-8">
          {status !== 'success' && status !== 'loading' && (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <ImageUploader
                    id="younger-self"
                    label="صورتك وأنت صغير"
                    onImageSelect={handleYoungerImageSelect}
                    previewUrl={youngerPreview}
                />
                <ImageUploader
                    id="older-self"
                    label="صورتك الآن"
                    onImageSelect={handleOlderImageSelect}
                    previewUrl={olderPreview}
                />
            </div>
          )}
          
          <div className="flex flex-col items-center justify-center">
            {status === 'idle' && (
               <button
                  onClick={handleGenerate}
                  disabled={!youngerImage || !olderImage}
                  className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-stone-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-indigo-300"
                >
                  إنشاء الصورة
                </button>
            )}

            {status === 'loading' && (
              <div className="text-center">
                <Spinner />
                <p className="mt-4 text-stone-600 animate-pulse">جاري إنشاء تحفتك الفنية... قد يستغرق هذا بعض الوقت.</p>
              </div>
            )}

            {error && <p className="text-red-600 bg-red-100 p-3 rounded-lg">{error}</p>}
            
            {status === 'success' && generatedImage && (
              <div className="w-full flex flex-col items-center text-center animate-fade-in">
                <h2 className="text-2xl font-bold mb-4 text-indigo-700">لقد اكتملت الصورة!</h2>
                <div className="relative w-full max-w-lg mb-6">
                    <img src={generatedImage} alt="Generated embrace" className="rounded-xl shadow-2xl w-full h-auto" />
                </div>
                <div className="flex flex-wrap gap-4">
                    <a
                        href={generatedImage}
                        download="embrace-yourself.png"
                        className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-green-300"
                    >
                        تحميل الصورة
                    </a>
                    <button
                        onClick={resetState}
                        className="px-6 py-3 bg-stone-500 text-white font-semibold rounded-lg shadow-md hover:bg-stone-600 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-stone-300"
                    >
                        البدء من جديد
                    </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
       <footer className="text-center mt-8 text-stone-500 text-sm">
            <p>صُنع بحب باستخدام React و Gemini API</p>
        </footer>
    </div>
  );
};

export default App;
