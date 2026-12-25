/** Registration type options for profile. */
export const REGISTRATION_TYPES = [
  { value: "private", label: "Private Limited Company" },
  { value: "llp", label: "LLP" },
  { value: "partnership", label: "Partnership" },
  { value: "proprietor", label: "Sole Proprietor" },
];

/** Country options (code, label, dialCode) for profile. */
export const COUNTRIES = [
  { code: "IN", label: "India", dialCode: "+91" },
  { code: "US", label: "United States", dialCode: "+1" },
  { code: "GB", label: "United Kingdom", dialCode: "+44" },
  { code: "CA", label: "Canada", dialCode: "+1" },
  { code: "AU", label: "Australia", dialCode: "+61" },
  { code: "NZ", label: "New Zealand", dialCode: "+64" },
  { code: "AE", label: "United Arab Emirates", dialCode: "+971" },
  { code: "SG", label: "Singapore", dialCode: "+65" },
  { code: "DE", label: "Germany", dialCode: "+49" },
  { code: "FR", label: "France", dialCode: "+33" },
  { code: "ES", label: "Spain", dialCode: "+34" },
  { code: "IT", label: "Italy", dialCode: "+39" },
  { code: "NL", label: "Netherlands", dialCode: "+31" },
  { code: "CH", label: "Switzerland", dialCode: "+41" },
  { code: "SE", label: "Sweden", dialCode: "+46" },
  { code: "BR", label: "Brazil", dialCode: "+55" },
  { code: "MX", label: "Mexico", dialCode: "+52" },
  { code: "ZA", label: "South Africa", dialCode: "+27" },
  { code: "JP", label: "Japan", dialCode: "+81" },
  { code: "CN", label: "China", dialCode: "+86" },
];

/** Month names (1-indexed: January = 1). Used e.g. for financial year start. */
export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
