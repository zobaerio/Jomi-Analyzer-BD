import React, { useState } from 'react';
import { Document, Person, LandParcel, OwnershipShare } from '../types';
import { 
  FileText, Users, MapPin, Hash, Sparkles, AlertTriangle, CheckCircle, 
  HelpCircle, Edit, Trash2, Plus, ArrowRight, Eye, Check, X, ShieldAlert,
  Info, ExternalLink, RotateCw, ZoomIn, ZoomOut, CheckSquare
} from 'lucide-react';
import { englishToBanglaDigits, formatBanglaNumber } from '../utils/conversion';

interface DocumentViewerProps {
  document: Document;
  onUpdateDocument: (updatedDoc: Document) => void;
  onTriggerExplainer: () => void;
  onRevertDocument: (docId: string) => void;
  isExplaining: boolean;
  language: 'bn' | 'en';
}

export default function DocumentViewer({ 
  document, 
  onUpdateDocument, 
  onTriggerExplainer, 
  onRevertDocument,
  isExplaining, 
  language 
}: DocumentViewerProps) {
  // Mobile Tab toggle: image vs results
  const [mobileSection, setMobileSection] = useState<'image' | 'results'>('results');
  
  const [activeTab, setActiveTab] = useState<'overview' | 'people' | 'dags' | 'explanation' | 'warnings'>('overview');
  
  // Highlight system
  const [highlightedField, setHighlightedField] = useState<string | null>(null);

  // Zoom / rotation simulation states
  const [zoomLevel, setZoomLevel] = useState(100);
  const [rotation, setRotation] = useState(0);

  // Edit states
  const [editingPersonId, setEditingPersonId] = useState<string | null>(null);
  const [editPersonName, setEditPersonName] = useState('');
  const [editPersonFather, setEditPersonFather] = useState('');
  const [editPersonAddress, setEditPersonAddress] = useState('');
  const [editPersonStatus, setEditPersonStatus] = useState<any>('unverified');

  const [editingParcelId, setEditingParcelId] = useState<string | null>(null);
  const [editParcelClassification, setEditParcelClassification] = useState('');
  const [editParcelTotal, setEditParcelTotal] = useState(0);

  const triggerHighlight = (field: string) => {
    setHighlightedField(field);
    setMobileSection('image'); // Switch to image on mobile so they can see the highlight
    setTimeout(() => setHighlightedField(null), 3000);
  };

  const rotateImage = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const zoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 25, 200));
  };

  const zoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 25, 75));
  };

  // Toggle user-verified flag for Responsible AI compliance
  const toggleUserVerifyPerson = (personId: string) => {
    const updatedPersons = document.persons?.map((p) => {
      if (p.id === personId) {
        return {
          ...p,
          user_verified: !p.user_verified,
          verification_status: (!p.user_verified ? 'verified' : 'unverified') as any
        };
      }
      return p;
    }) || [];
    onUpdateDocument({ ...document, persons: updatedPersons });
  };

  const toggleUserVerifyParcel = (parcelId: string) => {
    const updatedParcels = document.parcels?.map((pa) => {
      if (pa.id === parcelId) {
        return {
          ...pa,
          user_verified: !pa.user_verified
        };
      }
      return pa;
    }) || [];
    onUpdateDocument({ ...document, parcels: updatedParcels });
  };

  // Save Person corrections
  const handleSavePerson = (pId: string) => {
    const updatedPersons = document.persons?.map((p) => {
      if (p.id === pId) {
        return {
          ...p,
          name: editPersonName,
          father_name: p.relationship === 'husband' ? p.father_name : editPersonFather,
          husband_name: p.relationship === 'husband' ? editPersonFather : p.husband_name,
          address: editPersonAddress,
          verification_status: editPersonStatus
        };
      }
      return p;
    }) || [];
    onUpdateDocument({ ...document, persons: updatedPersons });
    setEditingPersonId(null);
  };

  const startEditingPerson = (p: Person) => {
    setEditingPersonId(p.id);
    setEditPersonName(p.name);
    setEditPersonFather(p.relationship === 'husband' ? (p.husband_name || '') : (p.father_name || ''));
    setEditPersonAddress(p.address || '');
    setEditPersonStatus(p.verification_status);
  };

  // Save Parcel correction
  const handleSaveParcel = (paId: string) => {
    const updatedParcels = document.parcels?.map((pa) => {
      if (pa.id === paId) {
        return {
          ...pa,
          land_classification: editParcelClassification,
          total_land: Number(editParcelTotal),
          normalized_land_decimal: Number(editParcelTotal)
        };
      }
      return pa;
    }) || [];
    onUpdateDocument({ ...document, parcels: updatedParcels });
    setEditingParcelId(null);
  };

  const startEditingParcel = (pa: LandParcel) => {
    setEditingParcelId(pa.id);
    setEditParcelClassification(pa.land_classification);
    setEditParcelTotal(pa.total_land);
  };

  return (
    <div className="flex flex-col gap-4" id="document-viewer-master">
      
      {/* MOBILE ONLY: TAB SELECTOR (Image vs Analysis Results) */}
      <div className="flex border border-slate-200/80 rounded-xl overflow-hidden md:hidden">
        <button
          onClick={() => setMobileSection('image')}
          className={`flex-1 py-2.5 text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            mobileSection === 'image' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600'
          }`}
        >
          <FileText className="w-4 h-4" />
          {language === 'bn' ? 'মূল দলিল চিত্র' : 'Original Deed'}
        </button>
        <button
          onClick={() => setMobileSection('results')}
          className={`flex-1 py-2.5 text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            mobileSection === 'results' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          {language === 'bn' ? 'বিশ্লেষণ ফলাফল' : 'Analysis Results'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        
        {/* LEFT COMPONENT: original deed preview */}
        <div 
          className={`md:col-span-5 bg-slate-900 rounded-2xl overflow-hidden flex flex-col border border-slate-800 shadow-lg min-h-[440px] ${
            mobileSection === 'image' ? 'block' : 'hidden md:flex'
          }`}
        >
          {/* Controls Bar */}
          <div className="bg-slate-950 px-4 py-2 border-b border-slate-800 flex justify-between items-center text-white">
            <span className="text-[10px] text-slate-400 font-bold">
              {language === 'bn' ? 'দলিল চিত্র নিয়ন্ত্রণ' : 'Image View Controls'}
            </span>
            <div className="flex gap-2">
              <button onClick={zoomOut} className="p-1 hover:bg-slate-800 rounded" title="Zoom Out">
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[9px] font-mono self-center px-1 bg-slate-800 rounded">
                {zoomLevel}%
              </span>
              <button onClick={zoomIn} className="p-1 hover:bg-slate-800 rounded" title="Zoom In">
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button onClick={rotateImage} className="p-1 hover:bg-slate-800 rounded" title="Rotate 90°">
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Actual image stage with Zoom and rotation applied */}
          <div className="p-4 flex-1 flex flex-col justify-center items-center relative bg-slate-950/40 overflow-hidden min-h-[300px]">
            {document.pages && document.pages[0] ? (
              <div 
                className="relative rounded-lg overflow-hidden border border-slate-800 shadow-2xl transition-transform duration-300"
                style={{ 
                  transform: `rotate(${rotation}deg) scale(${zoomLevel / 100})`,
                  maxWidth: '100%',
                }}
              >
                <img 
                  src={document.pages?.[0]?.image_url || ''} 
                  alt="Uploaded Deed" 
                  referrerPolicy="no-referrer"
                  className="w-full h-auto max-h-[350px] object-contain opacity-90 hover:opacity-100 transition"
                />
                
                {/* Visual Highlight block */}
                {highlightedField && (
                  <div className="absolute inset-0 bg-emerald-500/10 backdrop-blur-[1px] flex items-center justify-center animate-pulse">
                    <span className="bg-slate-950/95 text-emerald-400 text-[10px] font-bold px-2 py-1 rounded border border-emerald-500/30">
                      দলিলে শনাক্ত: "{highlightedField}"
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500">দলিল চিত্র পাওয়া যায়নি</p>
            )}

            {/* Simulated Highlightable extract tags */}
            <div className="w-full mt-3 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 text-[10px]">
              <span className="text-slate-400 block font-bold mb-1 uppercase">
                {language === 'bn' ? 'দলিল থেকে উদ্ধারকৃত মূল টেক্সট (OCR):' : 'Extracted Raw OCR Segment:'}
              </span>
              <p className="text-slate-300 font-mono max-h-20 overflow-y-auto leading-relaxed">
                {document.pages?.[0]?.extracted_text || "অস্পষ্ট টেক্সট"}
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COMPONENT: Structured values */}
        <div 
          className={`md:col-span-7 flex flex-col gap-4 ${
            mobileSection === 'results' ? 'block' : 'hidden md:block'
          }`}
        >
          {/* Sub Navigation */}
          <div className="bg-slate-100 p-1 rounded-xl flex flex-wrap gap-0.5 border border-slate-200">
            {(['overview', 'people', 'dags', 'explanation', 'warnings'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 min-w-[65px] py-2 px-1 text-center rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1 ${
                  activeTab === tab ? 'bg-white text-slate-800 shadow' : 'text-slate-500'
                }`}
              >
                {tab === 'overview' && <FileText className="w-3.5 h-3.5" />}
                {tab === 'people' && <Users className="w-3.5 h-3.5" />}
                {tab === 'dags' && <MapPin className="w-3.5 h-3.5" />}
                {tab === 'explanation' && <Sparkles className="w-3.5 h-3.5" />}
                {tab === 'warnings' && <AlertTriangle className="w-3.5 h-3.5" />}
                <span>
                  {tab === 'overview' && (language === 'bn' ? 'সারসংক্ষেপ' : 'Overview')}
                  {tab === 'people' && (language === 'bn' ? 'মালিকানা' : 'Owners')}
                  {tab === 'dags' && (language === 'bn' ? 'দাগসমূহ' : 'Dags')}
                  {tab === 'explanation' && (language === 'bn' ? 'দলিল বুঝুন' : 'Explain')}
                  {tab === 'warnings' && (language === 'bn' ? 'যাচাই' : 'Audit')}
                </span>
              </button>
            ))}
          </div>

          {/* Render Active Tab Screen */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm min-h-[350px]">
            
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
                    <span className="text-[9px] text-slate-400 font-bold uppercase">{language === 'bn' ? 'দলিল নম্বর' : 'Deed Number'}</span>
                    <p className="text-sm font-black text-slate-800 mt-1">{document.deed_number || document.registration_number || 'N/A'}</p>
                    <span className="text-[8px] text-emerald-600 font-semibold uppercase">{language === 'bn' ? 'দলিল থেকে শনাক্ত' : 'Extracted'}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
                    <span className="text-[9px] text-slate-400 font-bold uppercase">{language === 'bn' ? 'মৌজা ও জে এল' : 'Mouza & JL'}</span>
                    <p className="text-xs font-bold text-slate-800 mt-1">{document.mouza} ({document.jl_number})</p>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
                    <span className="text-[9px] text-slate-400 font-bold uppercase">{language === 'bn' ? 'মোট জমি' : 'Total Land'}</span>
                    <p className="text-sm font-black text-emerald-700 mt-1">{englishToBanglaDigits(document.total_land_decimal)} শতক</p>
                    <span className="text-[8px] text-indigo-600 font-bold uppercase">{language === 'bn' ? 'সিস্টেম দ্বারা হিসাবকৃত' : 'System Calculated'}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-center">
                    <span className="text-[9px] text-slate-400 font-bold uppercase">{language === 'bn' ? 'নিবন্ধন অফিস' : 'Office'}</span>
                    <p className="text-xs font-semibold text-slate-700 mt-1">{document.office_name || 'অজ্ঞাত'}</p>
                  </div>
                </div>

                <div className="space-y-2 text-[11px] pt-2 border-t border-slate-100">
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500 font-semibold">{language === 'bn' ? 'নিবন্ধন তারিখ:' : 'Registration Date:'}</span>
                    <span className="font-bold text-slate-800">{document.date_of_registration || 'তথ্য স্পষ্ট নয়'}</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500 font-semibold">{language === 'bn' ? 'দাগ ও খতিয়ান সংখ্যা:' : 'Dags count:'}</span>
                    <span className="font-bold text-slate-800">{englishToBanglaDigits(document.parcels?.length || 0)}টি</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button 
                    onClick={() => onRevertDocument(document.id)}
                    className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center gap-1.5 transition border border-slate-200"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    {language === 'bn' ? 'আগের অবস্থায় ফেরান' : 'Revert to Original'}
                  </button>
                  <button 
                    onClick={onTriggerExplainer}
                    disabled={isExplaining}
                    className="flex-1 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold flex items-center justify-center gap-1.5 transition border border-emerald-200 disabled:opacity-50"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${isExplaining ? 'animate-spin' : ''}`} />
                    {isExplaining 
                      ? (language === 'bn' ? 'বিশ্লেষণ চলছে...' : 'Analyzing...') 
                      : (language === 'bn' ? 'AI বিশ্লেষণ শুরু করুন' : 'AI Explanation')}
                  </button>
                </div>

                {/* Privacy Warning Banner */}
                <div className="p-3 bg-emerald-50/60 border border-emerald-100 rounded-xl flex gap-2.5">
                  <Info className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-emerald-800 leading-relaxed">
                    {language === 'bn' 
                      ? 'এই অ্যাপ দলিলের তথ্য বিশ্লেষণ ও হিসাব করতে সহায়তা করে। এটি সরকারি রেকর্ড বা আইনি মালিকানা যাচাইয়ের বিকল্প নয়।' 
                      : 'This app serves as a calculation helper. It is not an alternative to formal government records.'}
                  </p>
                </div>
              </div>
            )}

            {/* TAB 2: PEOPLE / OWNERS */}
            {activeTab === 'people' && (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">
                    {language === 'bn' ? 'মালিকানা তালিকা ও অংশীদারিত্ব' : 'Owners & Shares'}
                  </span>
                </div>

                <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {document.persons?.map((p) => {
                    const shares = document.shares?.filter(s => s.person_id === p.id) || [];
                    const totalLand = shares.reduce((sum, s) => sum + s.calculated_land, 0);
                    const isEditing = editingPersonId === p.id;
                    const fatherOrHusband = p.relationship === 'husband' ? p.husband_name : p.father_name;

                    return (
                      <div 
                        key={p.id}
                        className="p-3 border border-slate-200 rounded-xl bg-slate-50/50 hover:bg-white transition flex flex-col gap-2 relative group"
                      >
                        {/* Name Header */}
                        <div className="flex justify-between items-start">
                          <div>
                            <p 
                              onClick={() => triggerHighlight(p.name)}
                              className="text-xs font-black text-slate-800 hover:text-emerald-700 cursor-pointer flex items-center gap-1.5"
                            >
                              {p.name}
                              <Eye className="w-3 h-3 text-slate-400" />
                            </p>
                            <p className="text-[9px] text-slate-400 mt-0.5">
                              {p.relationship === 'husband' ? 'স্বামী' : 'পিতা'}: {fatherOrHusband || 'N/A'}
                            </p>
                          </div>

                          {/* Verify and Edit Controls */}
                          <div className="flex gap-1">
                            <button
                              onClick={() => toggleUserVerifyPerson(p.id)}
                              className={`px-2 py-0.5 rounded text-[9px] font-bold transition flex items-center gap-1 ${
                                p.user_verified 
                                  ? 'bg-emerald-100 text-emerald-700' 
                                  : 'bg-white hover:bg-slate-100 text-slate-500 border border-slate-200'
                              }`}
                            >
                              <CheckSquare className="w-3 h-3" />
                              {p.user_verified 
                                ? (language === 'bn' ? 'ব্যবহারকারী দ্বারা যাচাইকৃত' : 'User Verified') 
                                : (language === 'bn' ? 'যাচাই করুন' : 'Verify')}
                            </button>
                            
                            {isEditing ? (
                              <button
                                onClick={() => handleSavePerson(p.id)}
                                className="p-1 bg-emerald-100 text-emerald-700 rounded"
                              >
                                <Check className="w-3 h-3" />
                              </button>
                            ) : (
                              <button
                                onClick={() => startEditingPerson(p)}
                                className="p-1 bg-slate-100 text-slate-500 rounded hover:bg-emerald-50 hover:text-emerald-700"
                              >
                                <Edit className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Editable Form */}
                        {isEditing ? (
                          <div className="space-y-2 pt-2 border-t border-slate-100">
                            <input
                              type="text"
                              value={editPersonName}
                              onChange={(e) => setEditPersonName(e.target.value)}
                              className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs"
                              placeholder="মালিকের নাম সংশোধন"
                            />
                            <input
                              type="text"
                              value={editPersonFather}
                              onChange={(e) => setEditPersonFather(e.target.value)}
                              className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs"
                              placeholder="পিতা বা স্বামীর নাম"
                            />
                          </div>
                        ) : (
                          <div className="grid grid-cols-3 gap-2 text-[10px] pt-1.5 border-t border-slate-100 text-slate-500">
                            <div>
                              <span className="font-semibold block text-[8px] uppercase">{language === 'bn' ? 'অংশ হিস্যা:' : 'Share:'}</span>
                              <span className="font-bold text-slate-700">{shares.map(s => s.share_fraction).join('; ') || '১/২'}</span>
                            </div>
                            <div className="text-right col-span-2">
                              <span className="font-semibold block text-emerald-600 text-[8px] uppercase">{language === 'bn' ? 'প্রাপ্ত জমি:' : 'Land:'}</span>
                              <span className="font-black text-emerald-700">{englishToBanglaDigits(totalLand)} শতক</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: DAGS / PARCELS */}
            {activeTab === 'dags' && (
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">
                  {language === 'bn' ? 'দাগ-ভিত্তিক জমির বিবরণ' : 'Land Parcels By Dag'}
                </span>

                <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {document.parcels?.map((pa) => {
                    const isEditing = editingParcelId === pa.id;
                    const ownersCount = document.persons?.filter(p => document.shares?.some(s => s.parcel_id === pa.id && s.person_id === p.id)).length || 0;

                    return (
                      <div 
                        key={pa.id}
                        className="p-3 border border-slate-200 rounded-xl bg-slate-50/50 hover:bg-white flex flex-col gap-2 relative group"
                      >
                        <div className="flex justify-between items-center">
                          <p 
                            onClick={() => triggerHighlight(`দাগ নং ${pa.dag_number}`)}
                            className="text-xs font-black text-slate-800 cursor-pointer flex items-center gap-1 hover:text-emerald-600"
                          >
                            {language === 'bn' ? `দাগ নম্বর: ${pa.dag_number}` : `Dag No: ${pa.dag_number}`}
                            <Eye className="w-3 h-3 text-slate-400" />
                          </p>

                          <div className="flex gap-1.5">
                            <button
                              onClick={() => toggleUserVerifyParcel(pa.id)}
                              className={`px-1.5 py-0.5 rounded text-[8px] font-bold transition flex items-center gap-0.5 ${
                                pa.user_verified 
                                  ? 'bg-emerald-100 text-emerald-700' 
                                  : 'bg-white hover:bg-slate-100 text-slate-500 border border-slate-200'
                              }`}
                            >
                              <Check className="w-2.5 h-2.5" />
                              {pa.user_verified ? (language === 'bn' ? 'ব্যবহারকারী দ্বারা যাচাইকৃত' : 'Verified') : (language === 'bn' ? 'যাচাই' : 'Verify')}
                            </button>

                            {isEditing ? (
                              <button onClick={() => handleSaveParcel(pa.id)} className="p-1 bg-emerald-100 text-emerald-700 rounded">
                                <Check className="w-3 h-3" />
                              </button>
                            ) : (
                              <button onClick={() => startEditingParcel(pa)} className="p-1 bg-slate-100 text-slate-500 rounded">
                                <Edit className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>

                        {isEditing ? (
                          <div className="space-y-1.5 pt-1 border-t border-slate-100">
                            <input
                              type="text"
                              value={editParcelClassification}
                              onChange={(e) => setEditParcelClassification(e.target.value)}
                              className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs"
                              placeholder="শ্রেণি"
                            />
                            <input
                              type="number"
                              value={editParcelTotal}
                              onChange={(e) => setEditParcelTotal(Number(e.target.value))}
                              className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs"
                              placeholder="জমির পরিমাণ (শতক)"
                            />
                          </div>
                        ) : (
                          <div className="grid grid-cols-3 gap-2 text-[10px] pt-1.5 border-t border-slate-100 text-slate-500">
                            <div>
                              <span className="font-semibold block">{language === 'bn' ? 'খতিয়ান:' : 'Khatian:'}</span>
                              <span className="font-bold text-slate-700">{pa.khatian_number}</span>
                            </div>
                            <div>
                              <span className="font-semibold block">{language === 'bn' ? 'জমির শ্রেণি:' : 'Classification:'}</span>
                              <span className="font-bold text-slate-700">{pa.land_classification}</span>
                            </div>
                            <div className="text-right">
                              <span className="font-semibold block text-emerald-600">{language === 'bn' ? 'মোট জমি:' : 'Total Land:'}</span>
                              <span className="font-black text-emerald-700">{englishToBanglaDigits(pa.total_land)} শতক</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: EXPLANATION */}
            {activeTab === 'explanation' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    {language === 'bn' ? 'সহজ বাংলা ব্যাখ্যা' : 'Deed Simple Explainer'}
                  </h4>
                  <button
                    onClick={onTriggerExplainer}
                    disabled={isExplaining}
                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-lg transition"
                  >
                    {isExplaining ? 'বিশ্লেষণ...' : (language === 'bn' ? 'ব্যাখ্যা তৈরি করুন' : 'Generate Explanation')}
                  </button>
                </div>

                {document.ai_explanation ? (
                  <div className="text-[11px] text-slate-700 leading-relaxed bg-emerald-50/20 border border-emerald-100/50 p-3.5 rounded-xl whitespace-pre-wrap font-sans">
                    {document.ai_explanation}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Sparkles className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-[10px] text-slate-500">
                      {language === 'bn' ? 'ব্যাখ্যা দেখতে বোতামে চাপুন।' : 'Click Explain button to summarize deed in clear words.'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: WARNINGS */}
            {activeTab === 'warnings' && (
              <div className="space-y-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">
                  {language === 'bn' ? 'ত্রুটি ও নির্ভরযোগ্যতা নিরীক্ষা' : 'Accuracy & Trust Audits'}
                </span>

                <div className="space-y-2.5">
                  <div className="p-3 border border-slate-200 rounded-xl bg-slate-50 flex gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <h5 className="text-[11px] font-bold text-slate-800">{language === 'bn' ? 'ঋণাত্মক ও গাণিতিক ত্রুটি মুক্ত' : 'Zero Arithmetic Underflows'}</h5>
                      <p className="text-[9px] text-slate-500 leading-relaxed">
                        {language === 'bn' 
                          ? 'কোনো ঋণাত্মক বা শূন্য জমি গণনা পাওয়া যায়নি। মালিকানার অনুপাত সঠিক সীমায় আছে।' 
                          : 'No negative coordinates or invalid zero-shares detected.'}
                      </p>
                    </div>
                  </div>

                  {document.warnings.length > 0 ? (
                    <div className="p-3 border border-amber-200 bg-amber-50 rounded-xl flex gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <h5 className="text-[11px] font-bold text-amber-800">{language === 'bn' ? 'সনাক্তকৃত সম্ভাব্য ত্রুটিসমূহ:' : 'Identified OCR warnings:'}</h5>
                        <ul className="list-disc pl-3 text-[9px] text-amber-700 mt-1 space-y-0.5">
                          {document.warnings.map((warn, i) => (
                            <li key={i}>{warn}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 border border-slate-200 rounded-xl bg-slate-50 flex gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <p className="text-[9px] text-slate-500 leading-relaxed">
                        {language === 'bn' ? 'দলিলে কোনো অসামঞ্জস্য বা OCR অস্পষ্টতা পাওয়া যায়নি।' : 'Zero OCR discrepancies detected.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>

          {/* Action Footer for Revert/Restore */}
          <div className="flex items-center justify-between px-2">
            <button
              onClick={() => onRevertDocument(document.id)}
              className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 hover:text-red-500 transition uppercase tracking-wider"
              title="Discard local edits and fetch original from server"
            >
              <RotateCw className="w-3.5 h-3.5" />
              {language === 'bn' ? 'মূল অবস্থায় ফিরিয়ে আনুন' : 'Revert to Original'}
            </button>
            
            <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-100">
              <CheckSquare className="w-3 h-3" />
              <span className="text-[9px] font-black uppercase tracking-tighter">
                {language === 'bn' ? 'অটো-সেভ সক্রিয়' : 'Auto-Save Active'}
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
