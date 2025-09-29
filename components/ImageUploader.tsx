
import React from 'react';

interface ImageUploaderProps {
  id: string;
  label: string;
  onImageSelect: (file: File) => void;
  previewUrl: string | null;
}

const UploadIcon: React.FC = () => (
  <svg className="w-12 h-12 mx-auto text-stone-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ImageUploader: React.FC<ImageUploaderProps> = ({ id, label, onImageSelect, previewUrl }) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onImageSelect(event.target.files[0]);
    }
  };

  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-sm font-medium text-stone-700 mb-2 text-center">{label}</label>
      <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-stone-300 border-dashed rounded-md h-64 bg-stone-50 hover:bg-stone-100 transition-colors">
        <div className="space-y-1 text-center w-full flex items-center justify-center">
          {previewUrl ? (
            <div className="relative w-full h-full">
                <img src={previewUrl} alt="Preview" className="mx-auto max-h-full h-full w-auto object-contain rounded-md" />
                 <label htmlFor={id} className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 text-white text-sm font-bold opacity-0 hover:opacity-100 transition-opacity cursor-pointer rounded-md">
                   تغيير الصورة
                </label>
                 <input id={id} name={id} type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
            </div>
          ) : (
            <div className="w-full">
              <UploadIcon />
              <div className="flex text-sm text-stone-600 justify-center">
                <label htmlFor={id} className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                  <span>ارفع ملفًا</span>
                  <input id={id} name={id} type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                </label>
                <p className="pr-1">أو اسحبه وأفلته هنا</p>
              </div>
              <p className="text-xs text-stone-500">PNG, JPG, GIF up to 10MB</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
