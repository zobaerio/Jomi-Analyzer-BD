// Bangladeshi Land Unit Conversion Helpers

export interface ConvertedUnits {
  decimal: number;
  katha: number;
  bigha: number;
  acre: number;
  sqft: number;
  sqmeter: number;
}

// Convert a quantity in Decimals to all other common Bangladeshi units
export function convertDecimalToAll(decimalValue: number): ConvertedUnits {
  return {
    decimal: decimalValue,
    katha: decimalValue / 1.65, // 1 Katha = 1.65 Decimals
    bigha: decimalValue / 33.0, // 1 Bigha = 33 Decimals
    acre: decimalValue / 100.0, // 1 Acre = 100 Decimals
    sqft: decimalValue * 435.6, // 1 Decimal = 435.6 Sq Feet
    sqmeter: decimalValue * 40.47 // 1 Decimal = 40.47 Sq Meters
  };
}

// Map English digits to Bengali digits
export function englishToBanglaDigits(str: string | number): string {
  const strVal = String(str);
  const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return strVal.replace(/[0-9]/g, (w) => banglaDigits[parseInt(w)]);
}

// Map Bengali digits to English digits
export function banglaToEnglishDigits(str: string): string {
  const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return str.replace(/[০-৯]/g, (w) => banglaDigits.indexOf(w).toString());
}

// Format fractional share for display
export function formatFraction(fraction: string): string {
  return fraction;
}

// Convert numbers with decimals to Bengali formatted text
export function formatBanglaNumber(num: number, decimals: number = 2): string {
  const formatted = num.toFixed(decimals);
  // remove trailing zeros after decimal if they are unnecessary
  const trimmed = parseFloat(formatted).toString();
  return englishToBanglaDigits(trimmed);
}
