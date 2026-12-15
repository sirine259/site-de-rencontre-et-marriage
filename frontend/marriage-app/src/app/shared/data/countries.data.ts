export interface Country {
  code: string;
  name: string;
  phoneCode: string;
  flag: string;
}

export const COUNTRIES: Country[] = [
  { code: 'AF', name: 'Afghanistan', phoneCode: '+93', flag: '🇦🇫' },
  { code: 'AL', name: 'Albanie', phoneCode: '+355', flag: '🇦🇱' },
  { code: 'DZ', name: 'Algérie', phoneCode: '+213', flag: '🇩🇿' },
  { code: 'AD', name: 'Andorre', phoneCode: '+376', flag: '🇦🇩' },
  { code: 'AO', name: 'Angola', phoneCode: '+244', flag: '🇦🇴' },
  { code: 'AR', name: 'Argentine', phoneCode: '+54', flag: '🇦🇷' },
  { code: 'AM', name: 'Arménie', phoneCode: '+374', flag: '🇦🇲' },
  { code: 'AU', name: 'Australie', phoneCode: '+61', flag: '🇦🇺' },
  { code: 'AT', name: 'Autriche', phoneCode: '+43', flag: '🇦🇹' },
  { code: 'AZ', name: 'Azerbaïdjan', phoneCode: '+994', flag: '🇦🇿' },
  { code: 'BH', name: 'Bahreïn', phoneCode: '+973', flag: '🇧🇭' },
  { code: 'BD', name: 'Bangladesh', phoneCode: '+880', flag: '🇧🇩' },
  { code: 'BY', name: 'Biélorussie', phoneCode: '+375', flag: '🇧🇾' },
  { code: 'BE', name: 'Belgique', phoneCode: '+32', flag: '🇧🇪' },
  { code: 'BJ', name: 'Bénin', phoneCode: '+229', flag: '🇧🇯' },
  { code: 'BR', name: 'Brésil', phoneCode: '+55', flag: '🇧🇷' },
  { code: 'BG', name: 'Bulgarie', phoneCode: '+359', flag: '🇧🇬' },
  { code: 'BF', name: 'Burkina Faso', phoneCode: '+226', flag: '🇧🇫' },
  { code: 'BI', name: 'Burundi', phoneCode: '+257', flag: '🇧🇮' },
  { code: 'KH', name: 'Cambodge', phoneCode: '+855', flag: '🇰🇭' },
  { code: 'CM', name: 'Cameroun', phoneCode: '+237', flag: '🇨🇲' },
  { code: 'CA', name: 'Canada', phoneCode: '+1', flag: '🇨🇦' },
  { code: 'CV', name: 'Cap-Vert', phoneCode: '+238', flag: '🇨🇻' },
  { code: 'CF', name: 'République centrafricaine', phoneCode: '+236', flag: '🇨🇫' },
  { code: 'TD', name: 'Tchad', phoneCode: '+235', flag: '🇹🇩' },
  { code: 'CL', name: 'Chili', phoneCode: '+56', flag: '🇨🇱' },
  { code: 'CN', name: 'Chine', phoneCode: '+86', flag: '🇨🇳' },
  { code: 'CO', name: 'Colombie', phoneCode: '+57', flag: '🇨🇴' },
  { code: 'KM', name: 'Comores', phoneCode: '+269', flag: '🇰🇲' },
  { code: 'CG', name: 'Congo', phoneCode: '+242', flag: '🇨🇬' },
  { code: 'CR', name: 'Costa Rica', phoneCode: '+506', flag: '🇨🇷' },
  { code: 'CI', name: "Côte d'Ivoire", phoneCode: '+225', flag: '🇨🇮' },
  { code: 'HR', name: 'Croatie', phoneCode: '+385', flag: '🇭🇷' },
  { code: 'CU', name: 'Cuba', phoneCode: '+53', flag: '🇨🇺' },
  { code: 'CY', name: 'Chypre', phoneCode: '+357', flag: '🇨🇾' },
  { code: 'CZ', name: 'République tchèque', phoneCode: '+420', flag: '🇨🇿' },
  { code: 'DK', name: 'Danemark', phoneCode: '+45', flag: '🇩🇰' },
  { code: 'DJ', name: 'Djibouti', phoneCode: '+253', flag: '🇩🇯' },
  { code: 'EG', name: 'Égypte', phoneCode: '+20', flag: '🇪🇬' },
  { code: 'EE', name: 'Estonie', phoneCode: '+372', flag: '🇪🇪' },
  { code: 'ET', name: 'Éthiopie', phoneCode: '+251', flag: '🇪🇹' },
  { code: 'FI', name: 'Finlande', phoneCode: '+358', flag: '🇫🇮' },
  { code: 'FR', name: 'France', phoneCode: '+33', flag: '🇫🇷' },
  { code: 'GA', name: 'Gabon', phoneCode: '+241', flag: '🇬🇦' },
  { code: 'GM', name: 'Gambie', phoneCode: '+220', flag: '🇬🇲' },
  { code: 'GE', name: 'Géorgie', phoneCode: '+995', flag: '🇬🇪' },
  { code: 'DE', name: 'Allemagne', phoneCode: '+49', flag: '🇩🇪' },
  { code: 'GH', name: 'Ghana', phoneCode: '+233', flag: '🇬🇭' },
  { code: 'GR', name: 'Grèce', phoneCode: '+30', flag: '🇬🇷' },
  { code: 'GN', name: 'Guinée', phoneCode: '+224', flag: '🇬🇳' },
  { code: 'HT', name: 'Haïti', phoneCode: '+509', flag: '🇭🇹' },
  { code: 'HU', name: 'Hongrie', phoneCode: '+36', flag: '🇭🇺' },
  { code: 'IS', name: 'Islande', phoneCode: '+354', flag: '🇮🇸' },
  { code: 'IN', name: 'Inde', phoneCode: '+91', flag: '🇮🇳' },
  { code: 'ID', name: 'Indonésie', phoneCode: '+62', flag: '🇮🇩' },
  { code: 'IR', name: 'Iran', phoneCode: '+98', flag: '🇮🇷' },
  { code: 'IQ', name: 'Irak', phoneCode: '+964', flag: '🇮🇶' },
  { code: 'IE', name: 'Irlande', phoneCode: '+353', flag: '🇮🇪' },
  { code: 'IL', name: 'Israël', phoneCode: '+972', flag: '🇮🇱' },
  { code: 'IT', name: 'Italie', phoneCode: '+39', flag: '🇮🇹' },
  { code: 'JP', name: 'Japon', phoneCode: '+81', flag: '🇯🇵' },
  { code: 'JO', name: 'Jordanie', phoneCode: '+962', flag: '🇯🇴' },
  { code: 'KZ', name: 'Kazakhstan', phoneCode: '+7', flag: '🇰🇿' },
  { code: 'KE', name: 'Kenya', phoneCode: '+254', flag: '🇰🇪' },
  { code: 'KW', name: 'Koweït', phoneCode: '+965', flag: '🇰🇼' },
  { code: 'LV', name: 'Lettonie', phoneCode: '+371', flag: '🇱🇻' },
  { code: 'LB', name: 'Liban', phoneCode: '+961', flag: '🇱🇧' },
  { code: 'LY', name: 'Libye', phoneCode: '+218', flag: '🇱🇾' },
  { code: 'LT', name: 'Lituanie', phoneCode: '+370', flag: '🇱🇹' },
  { code: 'LU', name: 'Luxembourg', phoneCode: '+352', flag: '🇱🇺' },
  { code: 'MG', name: 'Madagascar', phoneCode: '+261', flag: '🇲🇬' },
  { code: 'MW', name: 'Malawi', phoneCode: '+265', flag: '🇲🇼' },
  { code: 'MY', name: 'Malaisie', phoneCode: '+60', flag: '🇲🇾' },
  { code: 'ML', name: 'Mali', phoneCode: '+223', flag: '🇲🇱' },
  { code: 'MT', name: 'Malte', phoneCode: '+356', flag: '🇲🇹' },
  { code: 'MR', name: 'Mauritanie', phoneCode: '+222', flag: '🇲🇷' },
  { code: 'MU', name: 'Maurice', phoneCode: '+230', flag: '🇲🇺' },
  { code: 'MX', name: 'Mexique', phoneCode: '+52', flag: '🇲🇽' },
  { code: 'MA', name: 'Maroc', phoneCode: '+212', flag: '🇲🇦' },
  { code: 'MZ', name: 'Mozambique', phoneCode: '+258', flag: '🇲🇿' },
  { code: 'MM', name: 'Myanmar', phoneCode: '+95', flag: '🇲🇲' },
  { code: 'NP', name: 'Népal', phoneCode: '+977', flag: '🇳🇵' },
  { code: 'NL', name: 'Pays-Bas', phoneCode: '+31', flag: '🇳🇱' },
  { code: 'NE', name: 'Niger', phoneCode: '+227', flag: '🇳🇪' },
  { code: 'NG', name: 'Nigéria', phoneCode: '+234', flag: '🇳🇬' },
  { code: 'NO', name: 'Norvège', phoneCode: '+47', flag: '🇳🇴' },
  { code: 'OM', name: 'Oman', phoneCode: '+968', flag: '🇴🇲' },
  { code: 'PK', name: 'Pakistan', phoneCode: '+92', flag: '🇵🇰' },
  { code: 'PS', name: 'Palestine', phoneCode: '+970', flag: '🇵🇸' },
  { code: 'PE', name: 'Pérou', phoneCode: '+51', flag: '🇵🇪' },
  { code: 'PH', name: 'Philippines', phoneCode: '+63', flag: '🇵🇭' },
  { code: 'PL', name: 'Pologne', phoneCode: '+48', flag: '🇵🇱' },
  { code: 'PT', name: 'Portugal', phoneCode: '+351', flag: '🇵🇹' },
  { code: 'QA', name: 'Qatar', phoneCode: '+974', flag: '🇶🇦' },
  { code: 'RO', name: 'Roumanie', phoneCode: '+40', flag: '🇷🇴' },
  { code: 'RU', name: 'Russie', phoneCode: '+7', flag: '🇷🇺' },
  { code: 'RW', name: 'Rwanda', phoneCode: '+250', flag: '🇷🇼' },
  { code: 'SA', name: 'Arabie saoudite', phoneCode: '+966', flag: '🇸🇦' },
  { code: 'SN', name: 'Sénégal', phoneCode: '+221', flag: '🇸🇳' },
  { code: 'RS', name: 'Serbie', phoneCode: '+381', flag: '🇷🇸' },
  { code: 'SC', name: 'Seychelles', phoneCode: '+248', flag: '🇸🇨' },
  { code: 'SL', name: 'Sierra Leone', phoneCode: '+232', flag: '🇸🇱' },
  { code: 'SG', name: 'Singapour', phoneCode: '+65', flag: '🇸🇬' },
  { code: 'SK', name: 'Slovaquie', phoneCode: '+421', flag: '🇸🇰' },
  { code: 'SI', name: 'Slovénie', phoneCode: '+386', flag: '🇸🇮' },
  { code: 'ZA', name: 'Afrique du Sud', phoneCode: '+27', flag: '🇿🇦' },
  { code: 'KR', name: 'Corée du Sud', phoneCode: '+82', flag: '🇰🇷' },
  { code: 'ES', name: 'Espagne', phoneCode: '+34', flag: '🇪🇸' },
  { code: 'LK', name: 'Sri Lanka', phoneCode: '+94', flag: '🇱🇰' },
  { code: 'SD', name: 'Soudan', phoneCode: '+249', flag: '🇸🇩' },
  { code: 'SE', name: 'Suède', phoneCode: '+46', flag: '🇸🇪' },
  { code: 'CH', name: 'Suisse', phoneCode: '+41', flag: '🇨🇭' },
  { code: 'SY', name: 'Syrie', phoneCode: '+963', flag: '🇸🇾' },
  { code: 'TW', name: 'Taïwan', phoneCode: '+886', flag: '🇹🇼' },
  { code: 'TJ', name: 'Tadjikistan', phoneCode: '+992', flag: '🇹🇯' },
  { code: 'TZ', name: 'Tanzanie', phoneCode: '+255', flag: '🇹🇿' },
  { code: 'TH', name: 'Thaïlande', phoneCode: '+66', flag: '🇹🇭' },
  { code: 'TG', name: 'Togo', phoneCode: '+228', flag: '🇹🇬' },
  { code: 'TN', name: 'Tunisie', phoneCode: '+216', flag: '🇹🇳' },
  { code: 'TR', name: 'Turquie', phoneCode: '+90', flag: '🇹🇷' },
  { code: 'UG', name: 'Ouganda', phoneCode: '+256', flag: '🇺🇬' },
  { code: 'UA', name: 'Ukraine', phoneCode: '+380', flag: '🇺🇦' },
  { code: 'AE', name: 'Émirats arabes unis', phoneCode: '+971', flag: '🇦🇪' },
  { code: 'GB', name: 'Royaume-Uni', phoneCode: '+44', flag: '🇬🇧' },
  { code: 'US', name: 'États-Unis', phoneCode: '+1', flag: '🇺🇸' },
  { code: 'UY', name: 'Uruguay', phoneCode: '+598', flag: '🇺🇾' },
  { code: 'UZ', name: 'Ouzbékistan', phoneCode: '+998', flag: '🇺🇿' },
  { code: 'VE', name: 'Venezuela', phoneCode: '+58', flag: '🇻🇪' },
  { code: 'VN', name: 'Vietnam', phoneCode: '+84', flag: '🇻🇳' },
  { code: 'YE', name: 'Yémen', phoneCode: '+967', flag: '🇾🇪' },
  { code: 'ZM', name: 'Zambie', phoneCode: '+260', flag: '🇿🇲' },
  { code: 'ZW', name: 'Zimbabwe', phoneCode: '+263', flag: '🇿🇼' },
];

export function getCountryByCode(code: string): Country | undefined {
  return COUNTRIES.find(c => c.code === code);
}

export function getCountryByPhoneCode(phoneCode: string): Country | undefined {
  return COUNTRIES.find(c => c.phoneCode === phoneCode);
}

export interface CardType {
  name: string;
  pattern: RegExp;
  format: number[];
  cvcLength: number;
  lengths: number[];
}

export const CARD_TYPES: CardType[] = [
  { name: 'Visa', pattern: /^4/, format: [4, 4, 4, 4], cvcLength: 3, lengths: [13, 16, 19] },
  { name: 'Mastercard', pattern: /^(5[1-5]|2[2-7])/, format: [4, 4, 4, 4], cvcLength: 3, lengths: [16] },
  { name: 'American Express', pattern: /^3[47]/, format: [4, 6, 5], cvcLength: 4, lengths: [15] },
  { name: 'Discover', pattern: /^(6011|65|64[4-9])/, format: [4, 4, 4, 4], cvcLength: 3, lengths: [16, 19] },
  { name: 'Diners Club', pattern: /^(36|38|300|301|302|303|304|305)/, format: [4, 6, 4], cvcLength: 3, lengths: [14, 16, 19] },
  { name: 'JCB', pattern: /^(352[89]|35[3-8])/, format: [4, 4, 4, 4], cvcLength: 3, lengths: [16, 17, 18, 19] },
  { name: 'UnionPay', pattern: /^62/, format: [4, 4, 4, 4], cvcLength: 3, lengths: [16, 17, 18, 19] },
  { name: 'Maestro', pattern: /^(5018|5020|5038|56|57|58|6[0-9]{2})/, format: [4, 4, 4, 4], cvcLength: 3, lengths: [12, 13, 14, 15, 16, 17, 18, 19] },
  { name: 'Visa Electron', pattern: /^(4026|417500|4508|4844|4913|4917)/, format: [4, 4, 4, 4], cvcLength: 3, lengths: [16] },
  { name: 'Dankort', pattern: /^(5019|4571)/, format: [4, 4, 4, 4], cvcLength: 3, lengths: [16] },
  { name: 'Carte Bancaire', pattern: /^[0-9]/, format: [4, 4, 4, 4], cvcLength: 3, lengths: [16] },
];

export function detectCardType(cardNumber: string): string {
  const cleaned = cardNumber.replace(/\s+/g, '');
  for (const card of CARD_TYPES) {
    if (card.pattern.test(cleaned) && card.lengths.some(l => cleaned.length <= l)) {
      return card.name;
    }
  }
  return 'Inconnu';
}

export function formatCardNumber(value: string): string {
  const cleaned = value.replace(/[^\d]/g, '');
  const cardType = CARD_TYPES.find(c => c.pattern.test(cleaned));
  if (!cardType) {
    if (cleaned.length <= 16) return cleaned.replace(/(\d{4})(?=\d)/g, '$1 ');
    return cleaned.substring(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
  }
  const parts: string[] = [];
  let pos = 0;
  for (const segLen of cardType.format) {
    if (pos >= cleaned.length) break;
    parts.push(cleaned.substring(pos, pos + segLen));
    pos += segLen;
  }
  return parts.join(' ');
}
