// Exporter and Download center helpers for Jomi Analyzer BD
import { Document, Person, LandParcel, OwnershipShare } from "../types";
import { englishToBanglaDigits, formatBanglaNumber } from "./conversion";

// Export to CSV helper
export function downloadCSV(filename: string, content: string) {
  const blob = new Blob([new Uint8Array([0xef, 0xbb, 0xbf]), content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Generate CSV for people table
export function exportPeopleCSV(persons: Person[], shares: OwnershipShare[], parcels: LandParcel[]) {
  let csvContent = "ক্রমিক,নাম,পিতা/স্বামী,ঠিকানা,সংশ্লিষ্ট দাগ,সংশ্লিষ্ট খতিয়ান,মালিকানার অংশ,প্রাপ্য জমি (শতক),যাচাই অবস্থা\n";
  persons.forEach((p, idx) => {
    const personShares = shares.filter(s => s.person_id === p.id);
    // Find dags and khatians from shares/parcels
    const relatedParcels = parcels.filter(pa => personShares.some(s => s.parcel_id === pa.id));
    const dags = relatedParcels.map(pa => pa.dag_number).join('; ');
    const khatians = relatedParcels.map(pa => pa.khatian_number).join('; ');
    
    const totalLand = personShares.reduce((sum, s) => sum + s.calculated_land, 0);
    const shareFractionStr = personShares.map(s => s.share_fraction).join('; ');
    const fatherOrHusband = p.relationship === 'husband' ? p.husband_name : p.father_name;
    
    csvContent += `"${idx + 1}","${p.name}","${fatherOrHusband}","${p.address || 'N/A'}","${dags}","${khatians}","${shareFractionStr}","${totalLand}","${p.verification_status}"\n`;
  });
  downloadCSV("owners_report.csv", csvContent);
}

// Generate CSV for dag-wise parcels table
export function exportDagsCSV(parcels: LandParcel[], persons: Person[], shares: OwnershipShare[]) {
  let csvContent = "দাগ নম্বর,খতিয়ান নম্বর,মৌজা,জমির শ্রেণি,মোট জমি (শতক),মালিক সংখ্যা,প্রত্যেকের প্রাপ্য অংশ\n";
  parcels.forEach((p) => {
    const dagShares = shares.filter(s => s.parcel_id === p.id);
    const owners = persons.filter(pe => dagShares.some(s => s.person_id === pe.id));
    const ownersStr = owners.map(o => {
      const sh = dagShares.find(s => s.person_id === o.id);
      return `${o.name} (${sh?.share_fraction || '১/২'})`;
    }).join('; ');

    csvContent += `"${p.dag_number}","${p.khatian_number}","${p.mouza || 'N/A'}","${p.land_classification}","${p.total_land}","${owners.length}","${ownersStr}"\n`;
  });
  downloadCSV("dags_report.csv", csvContent);
}

// Export Document as JSON
export function exportDocumentJSON(doc: Document) {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(doc, null, 2));
  const link = document.createElement("a");
  link.setAttribute("href", dataStr);
  link.setAttribute("download", `jomi_analysis_${doc.deed_number || doc.registration_number || 'document'}.json`);
  link.click();
}
