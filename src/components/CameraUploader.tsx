import React, { useState, useRef } from 'react';
import { 
  Camera, Image, FileText, Trash2, Plus, Sparkles, Check, 
  ArrowRight, ShieldAlert, AlertCircle, RefreshCw, X, ArrowUp, ArrowDown
} from 'lucide-react';
import { DocumentPage } from '../types';

interface CameraUploaderProps {
  onAnalyzeComplete: (newDoc: any) => void;
  onClose: () => void;
  language: 'bn' | 'en';
}

export default function CameraUploader({ onAnalyzeComplete, onClose, language }: CameraUploaderProps) {
  const [activeMode, setActiveMode] = useState<'options' | 'camera' | 'manager' | 'processing'>('options');
  const [pages, setPages] = useState<string[]>([
    'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=600&auto=format&fit=crop' // Preset placeholder for instant simulation
  ]);
  const [isStraightened, setIsStraightened] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Verification steps during OCR scanning
  const processingSteps = [
    { labelBn: 'দলিল প্রস্তুত করা হচ্ছে', labelEn: 'Preparing deed document' },
    { labelBn: 'লেখা শনাক্ত করা হচ্ছে (OCR)', labelEn: 'Recognizing Bengali Text (OCR)' },
    { labelBn: 'নাম ও অংশীদার শনাক্ত করা হচ্ছে', labelEn: 'Extracting names and owners' },
    { labelBn: 'দাগ নম্বর খোঁজা হচ্ছে', labelEn: 'Locating Dag numbers' },
    { labelBn: 'খতিয়ান নম্বর খোঁজা হচ্ছে', labelEn: 'Locating Khatian numbers' },
    { labelBn: 'জমির পরিমাণ শনাক্ত করা হচ্ছে', labelEn: 'Determining land volume' },
    { labelBn: 'মালিকানার হিসাব যাচাই করা হচ্ছে', labelEn: 'Auditing ownership formulas' },
  ];

  // Start scanning
  const triggerCamera = () => {
    setActiveMode('camera');
    setIsCameraActive(true);
    // Attempt camera streams
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then((stream) => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
          }
        })
        .catch((err) => {
          console.warn("Camera access denied, using simulated scanner framework:", err);
        });
    }
  };

  // Simulate snapping photo
  const snapPhoto = () => {
    // Add photo
    const randomPage = [
      'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1505664194779-8bebcb95c024?q=80&w=600&auto=format&fit=crop'
    ][Math.floor(Math.random() * 2)];
    setPages([...pages, randomPage]);
    setIsStraightened(true);
    
    // Stop streams
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setActiveMode('manager');
  };

  // Handle local simulation file upload
  const handleSelectFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const readers = Array.from(files).map((file: File) => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (ev) => resolve(ev.target?.result as string);
          reader.readAsDataURL(file);
        });
      });

      Promise.all(readers).then((results) => {
        setPages([...pages, ...results]);
        setActiveMode('manager');
      });
    }
  };

  // Run mock processing increments for responsible AI checklist
  const startAnalysis = async () => {
    setActiveMode('processing');
    setCurrentStep(0);

    const runSteps = (stepIdx: number) => {
      if (stepIdx < processingSteps.length) {
        setTimeout(() => {
          setCurrentStep(stepIdx);
          runSteps(stepIdx + 1);
        }, 800); // realistic scan timing
      } else {
        // Fetch actual mock processing payload from backend to populate lists
        setTimeout(async () => {
          try {
            const res = await fetch('/api/analyze', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                fileName: 'scanned_deed.png',
                fileType: 'image/png',
                fileData: pages[0],
                pagesCount: pages.length
              })
            });
            const data = await res.json();
            onAnalyzeComplete(data);
          } catch (err) {
            console.error("Scanning process failed:", err);
            // Default simulated fail-safe payload
            onClose();
          }
        }, 600);
      }
    };

    runSteps(0);
  };

  // Page reordering operations
  const movePage = (index: number, direction: 'up' | 'down') => {
    const nextPages = [...pages];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx >= 0 && targetIdx < pages.length) {
      const temp = nextPages[index];
      nextPages[index] = nextPages[targetIdx];
      nextPages[targetIdx] = temp;
      setPages(nextPages);
    }
  };

  const deletePage = (index: number) => {
    setPages(pages.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden" id="camera-scanner-modal">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-emerald-400" />
            <span className="text-sm font-bold">
              {language === 'bn' ? 'স্মার্ট দলিল ক্যামেরা স্ক্যানার' : 'Smart Deed Scanner'}
            </span>
          </div>
          <button 
            onClick={() => {
              if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
              }
              onClose();
            }}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Main View */}
        <div className="p-5">
          
          {/* MODE: OPTIONS SELECT */}
          {activeMode === 'options' && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600 mb-2">
                  <Camera className="w-8 h-8" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">
                  {language === 'bn' ? 'দলিলের ছবি তুলতে বা ফাইল যুক্ত করতে সিলেক্ট করুন' : 'Choose option to capture or upload deed'}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <button
                  onClick={triggerCamera}
                  className="p-4 bg-slate-50 border border-slate-200/80 hover:border-emerald-500/40 rounded-xl hover:bg-emerald-50/20 text-left transition flex items-center gap-3.5"
                >
                  <div className="p-3 bg-emerald-600 text-white rounded-xl">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{language === 'bn' ? 'Camera দিয়ে ছবি তুলুন' : 'Capture with Camera'}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">{language === 'bn' ? 'মোবাইল ক্যামেরা দিয়ে দলিলের পাতার সোজা ছবি তুলুন' : 'Keep document straight under daylight'}</p>
                  </div>
                </button>

                <label className="p-4 bg-slate-50 border border-slate-200/80 hover:border-emerald-500/40 rounded-xl hover:bg-emerald-50/20 text-left transition flex items-center gap-3.5 cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleSelectFiles}
                    className="hidden"
                  />
                  <div className="p-3 bg-indigo-600 text-white rounded-xl">
                    <Image className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{language === 'bn' ? 'Gallery থেকে ছবি নির্বাচন করুন' : 'Select from Photo Gallery'}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">{language === 'bn' ? 'আপনার ফোনে সংরক্ষিত দলিলের ছবি আপলোড করুন' : 'Choose existing page images'}</p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* MODE: CAMERA PREVIEW */}
          {activeMode === 'camera' && (
            <div className="flex flex-col gap-4">
              <div className="relative aspect-[3/4] bg-black rounded-xl overflow-hidden border border-slate-800">
                <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted></video>
                
                {/* Simulated Green Alignment Box */}
                <div className="absolute inset-6 border-2 border-dashed border-emerald-400/80 rounded-lg pointer-events-none flex flex-col justify-between p-4">
                  <div className="flex justify-between">
                    <div className="w-4 h-4 border-t-2 border-l-2 border-emerald-400"></div>
                    <div className="w-4 h-4 border-t-2 border-r-2 border-emerald-400"></div>
                  </div>
                  <div className="text-[10px] text-center text-emerald-300 font-bold bg-slate-900/60 py-1 px-2.5 rounded-full self-center">
                    {language === 'bn' ? 'দলিলের পাতা ফ্রেমের ভেতর সোজা রাখুন' : 'Align deed page straight inside the frame'}
                  </div>
                  <div className="flex justify-between">
                    <div className="w-4 h-4 border-b-2 border-l-2 border-emerald-400"></div>
                    <div className="w-4 h-4 border-b-2 border-r-2 border-emerald-400"></div>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="flex justify-center items-center gap-6 py-2">
                <button
                  onClick={() => {
                    if (videoRef.current?.srcObject) {
                      (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
                    }
                    setActiveMode('options');
                  }}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700"
                >
                  {language === 'bn' ? 'ফিরে যান' : 'Back'}
                </button>
                <button
                  onClick={snapPhoto}
                  className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg active:scale-95 transition"
                >
                  <div className="w-6 h-6 rounded-full border-2 border-white"></div>
                </button>
                <div className="w-12"></div>
              </div>
            </div>
          )}

          {/* MODE: PAGE LIST MANAGER */}
          {activeMode === 'manager' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-1">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {language === 'bn' ? `দলিলের পৃষ্ঠাসমূহ (${pages.length}টি)` : `Deed pages uploaded (${pages.length})`}
                </h4>
                <button
                  onClick={() => window.document.getElementById('add-page-input')?.click()}
                  className="text-xs font-bold text-emerald-600 flex items-center gap-1 hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {language === 'bn' ? 'পাতা যোগ করুন' : 'Add Page'}
                </button>
                <input
                  id="add-page-input"
                  type="file"
                  accept="image/*"
                  onChange={handleSelectFiles}
                  className="hidden"
                />
              </div>

              {/* Horizontal Scroll or list of Pages */}
              <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                {pages.map((p, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded-xl gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-12 bg-slate-200 rounded overflow-hidden border border-slate-300">
                        <img src={p} className="w-full h-full object-cover" alt="" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-700">
                          {language === 'bn' ? `পৃষ্ঠা ${idx + 1}` : `Page ${idx + 1}`}
                        </p>
                        <p className="text-[10px] text-slate-400 font-semibold">
                          {isStraightened ? (language === 'bn' ? 'অটো-ক্রপ সম্পন্ন' : 'Auto-straightened') : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() => movePage(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => movePage(idx, 'down')}
                        disabled={idx === pages.length - 1}
                        className="p-1 text-slate-400 hover:text-slate-600 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deletePage(idx)}
                        className="p-1 text-slate-400 hover:text-red-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Security Warning banner per instructions */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex gap-2.5">
                <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h5 className="text-[10px] font-bold text-amber-800">
                    {language === 'bn' ? 'ব্যক্তিগত তথ্য নিরাপত্তা সতর্কতা:' : 'Privacy Warning Note:'}
                  </h5>
                  <p className="text-[9px] text-amber-700/90 leading-relaxed mt-0.5">
                    {language === 'bn' 
                      ? 'আপনার দলিলে ব্যক্তিগত তথ্য থাকতে পারে। নিরাপদে ব্যবহার করুন এবং প্রয়োজন না হলে ফাইল সংরক্ষণ করবেন না।' 
                      : 'Uploaded pages may contain personal records. Only analyze and store what is required.'}
                  </p>
                </div>
              </div>

              {/* Primary Action */}
              <button
                onClick={startAnalysis}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/10 active:scale-98 transition"
              >
                <Sparkles className="w-4 h-4" />
                {language === 'bn' ? 'বিশ্লেষণ শুরু করুন' : 'Start Analysis & AI Extract'}
              </button>
            </div>
          )}

          {/* MODE: PROCESSING CHECKLIST PROGRESS BAR */}
          {activeMode === 'processing' && (
            <div className="space-y-4 py-4">
              <div className="text-center">
                <RefreshCw className="w-10 h-10 text-emerald-600 animate-spin mx-auto mb-3" />
                <h4 className="text-sm font-bold text-slate-800">
                  {language === 'bn' ? 'দলিল বিশ্লেষণ করা হচ্ছে...' : 'Document AI scanning pipeline active...'}
                </h4>
                <p className="text-[10px] text-slate-400 mt-1">
                  {language === 'bn' ? 'এটি সম্পন্ন হতে কয়েক সেকেন্ড সময় নিতে পারে।' : 'Analyzing nodes, boundaries, and ownership shares.'}
                </p>
              </div>

              {/* Progress Checklist */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-2.5">
                {processingSteps.map((step, idx) => {
                  const isDone = idx < currentStep;
                  const isActive = idx === currentStep;

                  return (
                    <div 
                      key={idx} 
                      className={`flex items-center gap-3 text-xs transition ${
                        isDone ? 'text-emerald-700 font-semibold' : isActive ? 'text-slate-800 font-bold' : 'text-slate-400'
                      }`}
                    >
                      <div className="shrink-0">
                        {isDone ? (
                          <div className="w-4 h-4 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center">
                            <Check className="w-2.5 h-2.5" />
                          </div>
                        ) : isActive ? (
                          <RefreshCw className="w-4 h-4 text-emerald-600 animate-spin" />
                        ) : (
                          <div className="w-4 h-4 bg-slate-200 rounded-full"></div>
                        )}
                      </div>
                      <span>{language === 'bn' ? step.labelBn : step.labelEn}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
