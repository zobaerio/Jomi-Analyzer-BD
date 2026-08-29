import React, { useState } from 'react';
import { Document, Person, LandParcel } from '../types';
import { Search, MapPin, User, FileText, Hash, Eye, Sparkles } from 'lucide-react';
import { englishToBanglaDigits, banglaToEnglishDigits } from '../utils/conversion';

interface SearchPanelProps {
  documents: Document[];
  onSelectDocument: (docId: string, focusSection?: string, focusId?: string) => void;
  language: 'bn' | 'en';
}

export default function SearchPanel({ documents, onSelectDocument, language }: SearchPanelProps) {
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'person' | 'dag' | 'khatian' | 'mouza'>('all');

  const cleanQuery = query.trim().toLowerCase();
  const cleanQueryEn = banglaToEnglishDigits(cleanQuery);
  const cleanQueryBn = englishToBanglaDigits(cleanQuery);

  const results: {
    type: 'document' | 'person' | 'dag' | 'khatian' | 'mouza';
    title: string;
    subtitle: string;
    details: string;
    documentId: string;
    docName: string;
    focusSection?: string;
    focusId?: string;
  }[] = [];

  if (cleanQuery.length >= 1) {
    documents.forEach((doc) => {
      // 1. Search Document Info (Deed number, mouza)
      const deedMatch = (doc.deed_number || '').toLowerCase().includes(cleanQuery) || 
                        (doc.deed_number || '').toLowerCase().includes(cleanQueryEn) ||
                        (doc.deed_number || '').toLowerCase().includes(cleanQueryBn) ||
                        (doc.registration_number || '').toLowerCase().includes(cleanQuery);
      
      const mouzaMatch = (doc.mouza || '').toLowerCase().includes(cleanQuery);
      const jlMatch = (doc.jl_number || '').toLowerCase().includes(cleanQuery) ||
                      (doc.jl_number || '').toLowerCase().includes(cleanQueryEn) ||
                      (doc.jl_number || '').toLowerCase().includes(cleanQueryBn);

      if ((deedMatch || mouzaMatch || jlMatch) && (filterType === 'all' || filterType === 'mouza')) {
        results.push({
          type: 'document',
          title: language === 'bn' ? `দলিল নং: ${doc.deed_number || doc.registration_number || 'N/A'}` : `Deed No: ${doc.deed_number || doc.registration_number || 'N/A'}`,
          subtitle: language === 'bn' ? `মৌজা: ${doc.mouza}, জে এল নং: ${doc.jl_number}` : `Mouza: ${doc.mouza}, JL: ${doc.jl_number}`,
          details: language === 'bn' ? `নিবন্ধন তারিখ: ${doc.date_of_registration || 'অজ্ঞাত'} | অফিস: ${doc.office_name || 'অজ্ঞাত'}` : `Reg Date: ${doc.date_of_registration || 'Unknown'} | Office: ${doc.office_name || 'Unknown'}`,
          documentId: doc.id,
          docName: doc.name
        });
      }

      // 2. Search People (Name, Father, Address)
      doc.persons?.forEach((p) => {
        const nameMatch = p.name.toLowerCase().includes(cleanQuery) || (p.name_english && p.name_english.toLowerCase().includes(cleanQuery));
        const fatherMatch = (p.father_name || '').toLowerCase().includes(cleanQuery) || (p.husband_name || '').toLowerCase().includes(cleanQuery);
        const addressMatch = (p.address || '').toLowerCase().includes(cleanQuery);

        if ((nameMatch || fatherMatch || addressMatch) && (filterType === 'all' || filterType === 'person')) {
          results.push({
            type: 'person',
            title: p.name,
            subtitle: language === 'bn' ? `${p.relationship}: ${p.husband_name || p.father_name || 'N/A'}` : `${p.relationship}: ${p.husband_name || p.father_name || 'N/A'}`,
            details: language === 'bn' ? `ঠিকানা: ${p.address || 'N/A'} | দলিল নং: ${doc.deed_number || 'N/A'}` : `Address: ${p.address || 'N/A'} | Deed No: ${doc.deed_number || 'N/A'}`,
            documentId: doc.id,
            docName: doc.name,
            focusSection: 'people',
            focusId: p.id
          });
        }
      });

      // 3. Search Land Parcels (Dag, Khatian, Classification)
      doc.parcels?.forEach((p) => {
        const dagMatch = p.dag_number.toLowerCase().includes(cleanQuery) || 
                         p.dag_number.toLowerCase().includes(cleanQueryEn) ||
                         p.dag_number.toLowerCase().includes(cleanQueryBn);
        const khatianMatch = p.khatian_number.toLowerCase().includes(cleanQuery) ||
                             p.khatian_number.toLowerCase().includes(cleanQueryEn) ||
                             p.khatian_number.toLowerCase().includes(cleanQueryBn);
        const classMatch = p.land_classification.toLowerCase().includes(cleanQuery);

        if (dagMatch && (filterType === 'all' || filterType === 'dag')) {
          results.push({
            type: 'dag',
            title: language === 'bn' ? `দাগ নম্বর: ${p.dag_number}` : `Dag Number: ${p.dag_number}`,
            subtitle: language === 'bn' ? `খতিয়ান নম্বর: ${p.khatian_number} | মৌজা: ${p.mouza}` : `Khatian No: ${p.khatian_number} | Mouza: ${p.mouza}`,
            details: language === 'bn' ? `শ্রেণি: ${p.land_classification} | মোট জমি: ${p.total_land} শতক` : `Class: ${p.land_classification} | Total: ${p.total_land} Dec`,
            documentId: doc.id,
            docName: doc.name,
            focusSection: 'parcels',
            focusId: p.id
          });
        }

        if (khatianMatch && (filterType === 'all' || filterType === 'khatian')) {
          results.push({
            type: 'khatian',
            title: language === 'bn' ? `খতিয়ান নম্বর: ${p.khatian_number}` : `Khatian Number: ${p.khatian_number}`,
            subtitle: language === 'bn' ? `দাগ নম্বর: ${p.dag_number} | মৌজা: ${p.mouza}` : `Dag No: ${p.dag_number} | Mouza: ${p.mouza}`,
            details: language === 'bn' ? `শ্রেণি: ${p.land_classification} | মোট জমি: ${p.total_land} শতক` : `Class: ${p.land_classification} | Total: ${p.total_land} Dec`,
            documentId: doc.id,
            docName: doc.name,
            focusSection: 'parcels',
            focusId: p.id
          });
        }
      });
    });
  }

  // Pre-seed search queries for rapid mobile tapping
  const suggestionQueries = [
    { labelBn: 'রহিম', labelEn: 'Rahim', query: 'রহিম' },
    { labelBn: 'দাগ ১২৫', labelEn: 'Dag 125', query: '১২৫' },
    { labelBn: 'খতিয়ান ৭৮', labelEn: 'Khatian 78', query: '৭৮' },
    { labelBn: 'সাভার', labelEn: 'Savar', query: 'সাভার' }
  ];

  return (
    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 mb-6" id="search-panel-container">
      <div className="flex flex-col gap-3.5 mb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Search className="w-4.5 h-4.5 text-emerald-600" />
            {language === 'bn' ? 'স্মার্ট দলিল অনুসন্ধান ইঞ্জিন' : 'Smart Deed Search Engine'}
          </h2>
          <p className="text-[10px] text-slate-500 mt-0.5">
            {language === 'bn' 
              ? 'ব্যক্তির নাম, পিতা/স্বামী, দাগ নম্বর, খতিয়ান, বা দলিল নম্বর দিয়ে খুঁজুন' 
              : 'Find owners, father/husband names, dag, khatian numbers instantly'}
          </p>
        </div>

        {/* Suggestion Quick Tags */}
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-[9px] text-slate-400 uppercase font-bold">
            {language === 'bn' ? 'পরামর্শ:' : 'Suggestions:'}
          </span>
          {suggestionQueries.map((item, idx) => (
            <button
              key={idx}
              onClick={() => setQuery(item.query)}
              className="text-[10px] px-2.5 py-1 bg-white border border-slate-200 hover:border-emerald-500/30 text-slate-600 hover:bg-emerald-50/20 rounded-lg transition"
            >
              {language === 'bn' ? item.labelBn : item.labelEn}
            </button>
          ))}
        </div>

        {/* Filter Badges */}
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'person', 'dag', 'khatian', 'mouza'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                filterType === type
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white hover:bg-slate-100 text-slate-500 border border-slate-200'
              }`}
            >
              {type === 'all' && (language === 'bn' ? 'সব তথ্য' : 'All')}
              {type === 'person' && (language === 'bn' ? 'ব্যক্তি/মালিক' : 'Owner')}
              {type === 'dag' && (language === 'bn' ? 'দাগ নম্বর' : 'Dag No')}
              {type === 'khatian' && (language === 'bn' ? 'খতিয়ান' : 'Khatian')}
              {type === 'mouza' && (language === 'bn' ? 'মৌজা/দলিল' : 'Mouza/Deed')}
            </button>
          ))}
        </div>
      </div>

      {/* Input Group */}
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={language === 'bn' ? "যেমন: রহিম, দাগ ১২৫, খতিয়ান ৭৮, সাভার..." : "Search name, dag 125, khatian 78, Savar..."}
          className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 focus:outline-none transition text-slate-800"
        />
        <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-slate-400" />
      </div>

      {/* Results Box */}
      {query.length >= 1 && (
        <div className="mt-3.5 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-md max-h-[300px] overflow-y-auto">
          <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 flex justify-between items-center">
            <span className="text-[10px] font-bold text-slate-500">
              {language === 'bn' ? `ফলাফল (${results.length}টি)` : `Results (${results.length})`}
            </span>
          </div>

          {results.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-xs">
              {language === 'bn' ? 'কোনো মিল পাওয়া যায়নি।' : 'No matches found.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {results.map((res, index) => (
                <div
                  key={index}
                  className="p-3 hover:bg-slate-50/50 transition flex justify-between items-center gap-3"
                >
                  <div className="flex gap-2.5 items-start">
                    <div className="mt-0.5 p-1.5 rounded bg-emerald-50 text-emerald-600">
                      {res.type === 'person' && <User className="w-3.5 h-3.5" />}
                      {res.type === 'dag' && <MapPin className="w-3.5 h-3.5" />}
                      {res.type === 'khatian' && <Hash className="w-3.5 h-3.5" />}
                      {(res.type === 'document' || res.type === 'mouza') && <FileText className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">{res.title}</h4>
                      <p className="text-[10px] text-slate-500 font-medium mt-0.5">{res.subtitle}</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">{res.details}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => onSelectDocument(res.documentId, res.focusSection, res.focusId)}
                    className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 text-[10px] font-bold rounded-lg transition"
                  >
                    <Eye className="w-3 h-3" />
                    {language === 'bn' ? 'দেখুন' : 'View'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
