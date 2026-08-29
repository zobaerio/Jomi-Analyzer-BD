import React, { useState } from 'react';
import { Document, Person, LandParcel, OwnershipShare } from '../types';
import { Calculator, HelpCircle, Edit2, Check, RefreshCw, AlertTriangle, Info, BookOpen, ChevronRight } from 'lucide-react';
import { englishToBanglaDigits, banglaToEnglishDigits, formatBanglaNumber } from '../utils/conversion';

interface ShareCalculatorProps {
  document: Document;
  onUpdateShare: (personId: string, dagNumber: string, fraction: string, percentage: number) => void;
  language: 'bn' | 'en';
}

export default function ShareCalculator({ document, onUpdateShare, language }: ShareCalculatorProps) {
  const [editingShareId, setEditingShareId] = useState<string | null>(null);
  const [editFraction, setEditFraction] = useState('');
  const [editPercentage, setEditPercentage] = useState(0);
  const [selectedAuditShare, setSelectedAuditShare] = useState<OwnershipShare | null>(null);

  const handleStartEdit = (share: OwnershipShare) => {
    setEditingShareId(`${share.person_id}-${share.parcel_id}`);
    setEditFraction(share.share_fraction);
    setEditPercentage(share.share_percentage);
  };

  const handleSaveEdit = (share: OwnershipShare) => {
    onUpdateShare(share.person_id, share.parcel_id, editFraction, Number(editPercentage));
    setEditingShareId(null);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4" id="share-calculator-container">
      <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Calculator className="w-4.5 h-4.5 text-emerald-600" />
            {language === 'bn' ? 'দলিল অংশ হিসাব ইঞ্জিন' : 'Land Share Calculation Engine'}
          </h3>
          <p className="text-[10px] text-slate-500 mt-0.5">
            {language === 'bn' 
              ? 'মালিকানা অংশ এবং দাগ-ভিত্তিক প্রাপ্য জমির গাণিতিক হিসাব বিবরণী' 
              : 'Detailed land calculations per shareholder & parcel'}
          </p>
        </div>
      </div>

      {/* Warnings / Discrepancies */}
      {document.warnings.length > 0 && (
        <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-3 flex gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-[10px] font-bold text-amber-800">
              {language === 'bn' ? 'অংশীদারিত্বের হিসাবে অসঙ্গতি পাওয়া গেছে:' : 'Calculation audit alerts:'}
            </h4>
            <ul className="list-disc pl-4 mt-0.5 text-[9px] text-amber-700 space-y-0.5">
              {document.warnings.map((warn, i) => (
                <li key={i}>{warn}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Grid of Calculations */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {document.shares?.map((share, index) => {
          const person = document.persons?.find((p) => p.id === share.person_id);
          const parcel = document.parcels?.find((p) => p.id === share.parcel_id);
          if (!person || !parcel) return null;

          const isEditing = editingShareId === `${share.person_id}-${share.parcel_id}`;

          return (
            <div
              key={index}
              className="border border-slate-200 hover:border-emerald-500/30 rounded-xl p-3 bg-slate-50/50 hover:bg-white transition relative group flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1">
                      {person.name}
                      <span className="text-[8px] bg-slate-200 text-slate-600 font-semibold px-1 rounded">
                        {language === 'bn' ? 'দলিল থেকে শনাক্ত' : 'Extracted'}
                      </span>
                    </h4>
                    <p className="text-[9px] text-slate-400">
                      {language === 'bn' ? 'পিতা/স্বামী' : 'Father/Husband'}: {person.relationship === 'husband' ? person.husband_name : person.father_name}
                    </p>
                  </div>
                  
                  {isEditing ? (
                    <button
                      onClick={() => handleSaveEdit(share)}
                      className="p-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStartEdit(share)}
                      className="p-1 rounded bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-400 transition"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Audit Trail Points */}
                <div className="space-y-1.5 pl-2 border-l-2 border-slate-200 text-[10px]">
                  <div>
                    <span className="text-slate-400 font-semibold">{language === 'bn' ? 'দাগ ও খতিয়ান:' : 'Dag & Khatian:'}</span>{' '}
                    <span className="font-bold text-slate-700">দাগ {parcel.dag_number} | খতিয়ান {parcel.khatian_number}</span>
                  </div>

                  <div>
                    <span className="text-slate-400 font-semibold">{language === 'bn' ? 'দাগের মোট জমি:' : 'Total Dag Land:'}</span>{' '}
                    <span className="font-bold text-slate-700">
                      {englishToBanglaDigits(parcel.total_land)} {parcel.unit} ({englishToBanglaDigits(parcel.normalized_land_decimal)} শতক)
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 font-semibold">{language === 'bn' ? 'হিস্যা অংশ:' : 'Ownership Share:'}</span>{' '}
                    {isEditing ? (
                      <div className="flex gap-1 items-center mt-1">
                        <input
                          type="text"
                          value={editFraction}
                          onChange={(e) => setEditFraction(e.target.value)}
                          className="w-14 bg-white border border-slate-300 rounded px-1 text-[10px]"
                          placeholder="ভগ্নাংশ"
                        />
                        <input
                          type="number"
                          value={editPercentage}
                          onChange={(e) => setEditPercentage(Number(e.target.value))}
                          className="w-12 bg-white border border-slate-300 rounded px-1 text-[10px]"
                          placeholder="%"
                        />
                      </div>
                    ) : (
                      <span className="font-bold text-emerald-700">
                        {share.share_fraction} ({englishToBanglaDigits(share.share_percentage)}%)
                      </span>
                    )}
                  </div>

                  <div className="pt-1">
                    <span className="text-emerald-600 font-bold block text-[9px] uppercase">
                      {language === 'bn' ? 'সিস্টেম দ্বারা হিসাবকৃত জমি:' : 'Calculated Land:'}
                    </span>
                    <span className="font-black text-emerald-700 text-xs">
                      {englishToBanglaDigits(share.calculated_land)} শতক
                    </span>
                  </div>
                </div>
              </div>

              {/* Collapsible formula and audit triggers */}
              <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between">
                <button
                  onClick={() => setSelectedAuditShare(selectedAuditShare === share ? null : share)}
                  className="text-[9px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5"
                >
                  <BookOpen className="w-3 h-3" />
                  {language === 'bn' ? 'কীভাবে হিসাব হলো? 🧮' : 'How calculated? 🧮'}
                </button>
                <span className="font-mono text-[9px] bg-slate-100 px-1 py-0.5 rounded border border-slate-200 text-slate-600 font-bold">
                  {share.formula}
                </span>
              </div>

              {/* Expand audit block */}
              {selectedAuditShare === share && (
                <div className="mt-2 p-2 bg-emerald-50/60 border border-emerald-100 rounded-lg text-[10px] text-emerald-800 space-y-1">
                  <p className="font-bold border-b border-emerald-200 pb-0.5">গাণিতিক সূত্রধারা (Audit Formula Chain):</p>
                  <p>• {language === 'bn' ? 'দাগের মোট জমি' : 'Total parcel land'} = {parcel.total_land} শতক</p>
                  <p>• {language === 'bn' ? 'অংশীদারের ভগ্নাংশ হিস্যা' : 'Shareholder fraction'} = {share.share_fraction} ({share.share_percentage}%)</p>
                  <p>• {language === 'bn' ? 'হিসাব প্রণালী' : 'Formula computation'}: {parcel.total_land} × {share.share_fraction} = {share.calculated_land} শতক</p>
                  <p className="text-[9px] text-slate-400 italic">
                    {language === 'bn' ? '*এই প্রাপ্য হিসাবটি দলিলে প্রাপ্ত সূত্রভিত্তিক।' : '*This calculation uses standard survey guidelines.'}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
