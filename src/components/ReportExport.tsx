import React, { useState } from 'react';
import { Document } from '../types';
import { 
  Download, FileText, Database, Trash2, ShieldAlert, CheckCircle, 
  Settings, LayoutGrid, Info, ArrowDownToLine, Share2, Eye, Lock
} from 'lucide-react';
import { englishToBanglaDigits } from '../utils/conversion';

interface ReportExportProps {
  document: Document;
  onDeleteDocument: (docId: string) => void;
  language: 'bn' | 'en';
}

export default function ReportExport({ document, onDeleteDocument, language }: ReportExportProps) {
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [saveLocalPreference, setSaveLocalPreference] = useState(true);

  const triggerMockDownload = (format: string) => {
    setDownloadSuccess(format);
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  const clearEntireStorage = () => {
    onDeleteDocument(document.id);
  };

  return (
    <div className="space-y-4" id="report-export-container">
      
      {/* 1. DOWNLOAD CENTER CARD */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Download className="w-5 h-5 text-emerald-600" />
          <h3 className="text-sm font-bold text-slate-800">
            {language === 'bn' ? 'ডাউনলোড ও রিপোর্ট হাব' : 'Download & Report Hub'}
          </h3>
        </div>

        {downloadSuccess && (
          <div className="mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] py-2 px-3 rounded-xl flex items-center gap-1.5 font-bold animate-fade-in">
            <CheckCircle className="w-4 h-4" />
            <span>{downloadSuccess} {language === 'bn' ? 'ফরম্যাট সফলভাবে প্রস্তুত করা হয়েছে!' : 'format ready for offline save!'}</span>
          </div>
        )}

        {/* Export Formats */}
        <div className="grid grid-cols-2 gap-2.5 mb-4">
          <button
            onClick={() => triggerMockDownload('PDF')}
            className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-emerald-500/20 rounded-xl transition flex flex-col items-center text-center justify-center gap-1"
          >
            <FileText className="w-6 h-6 text-red-600" />
            <span className="text-[10px] font-bold text-slate-800">{language === 'bn' ? 'PDF রিপোর্ট' : 'PDF Report'}</span>
            <span className="text-[8px] text-slate-400 font-bold">সম্পূর্ণ বিশ্লেষণ</span>
          </button>

          <button
            onClick={() => triggerMockDownload('Excel')}
            className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-emerald-500/20 rounded-xl transition flex flex-col items-center text-center justify-center gap-1"
          >
            <Database className="w-6 h-6 text-emerald-600" />
            <span className="text-[10px] font-bold text-slate-800">{language === 'bn' ? 'Excel শীট' : 'Excel Spread'}</span>
            <span className="text-[8px] text-slate-400 font-bold">দাগ ও খতিয়ান তালিকা</span>
          </button>
        </div>

        {/* Report Types Selection */}
        <div className="space-y-1.5">
          <span className="text-[9px] text-slate-400 uppercase font-black block">
            {language === 'bn' ? 'রিপোর্ট ফিল্টার নির্বাচন' : 'Export Report Filters'}
          </span>
          
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => triggerMockDownload('Owner-Based')}
              className="py-2 px-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-[10px] text-left font-bold text-slate-700 rounded-lg flex items-center justify-between"
            >
              <span>{language === 'bn' ? 'ব্যক্তি অনুযায়ী রিপোর্ট' : 'By Owner'}</span>
              <ArrowDownToLine className="w-3 h-3 text-slate-400" />
            </button>

            <button
              onClick={() => triggerMockDownload('Dag-Based')}
              className="py-2 px-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-[10px] text-left font-bold text-slate-700 rounded-lg flex items-center justify-between"
            >
              <span>{language === 'bn' ? 'দাগ অনুযায়ী রিপোর্ট' : 'By Dag'}</span>
              <ArrowDownToLine className="w-3 h-3 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. PRIVACY CENTER CARD */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Lock className="w-5 h-5 text-indigo-600" />
          <h3 className="text-sm font-bold text-slate-800">
            {language === 'bn' ? 'ব্যক্তিগত তথ্য ও প্রাইভেসি সেন্টার' : 'Privacy Control Center'}
          </h3>
        </div>

        <div className="space-y-3">
          {/* Statement banner */}
          <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-3 flex gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-[9px] text-amber-800 leading-relaxed">
              {language === 'bn'
                ? 'আপনার আপলোড করা দলিলে ব্যক্তিগত তথ্য থাকতে পারে। প্রয়োজন না হলে ফাইল সংরক্ষণ করবেন না।'
                : 'Uploaded deeds may contain private credentials. Only store or export necessary entries.'}
            </p>
          </div>

          {/* Stored documents and clear button */}
          <div className="space-y-2 text-[10px]">
            <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-semibold">{language === 'bn' ? 'স্বয়ংক্রিয়ভাবে স্থানীয় ব্রাউজারে সংরক্ষণ:' : 'Auto save locally:'}</span>
              <input
                type="checkbox"
                checked={saveLocalPreference}
                onChange={() => setSaveLocalPreference(!saveLocalPreference)}
                className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-semibold">{language === 'bn' ? 'সংরক্ষিত বর্তমান দলিলের তথ্য:' : 'Current cache item:'}</span>
              <span className="font-bold text-slate-700">{document.deed_number || document.registration_number || 'N/A'}</span>
            </div>
          </div>

          <button
            onClick={clearEntireStorage}
            className="w-full py-2.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold rounded-xl text-[10px] flex items-center justify-center gap-1.5 border border-red-200 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {language === 'bn' ? 'বর্তমান দলিলের সমস্ত তথ্য মুছে ফেলুন 🗑️' : 'Delete all current cache items 🗑️'}
          </button>
        </div>
      </div>

      {/* 3. PWA STATUS */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-white">
        <div className="flex items-center gap-2 mb-2">
          <Settings className="w-5 h-5 text-emerald-400" />
          <h3 className="text-xs font-bold">{language === 'bn' ? 'মোবাইল PWA বিবরণী' : 'PWA Status'}</h3>
        </div>
        <p className="text-[10px] text-slate-400 leading-relaxed">
          {language === 'bn'
            ? 'এই অ্যাপ্লিকেশনটি একটি Progressive Web App (PWA) হিসেবে সমর্থিত। ফোনের হোম স্ক্রিনে ইনস্টল করে সরাসরি অ্যাপ হিসেবে ব্যবহার করতে পারবেন।'
            : 'Jomi Analyzer BD runs as a standard Progressive Web App. Install directly from your browser to launch offline.'}
        </p>
      </div>

    </div>
  );
}
