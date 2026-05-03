export type CountryCode = 'DE' | 'IT' | 'AL' | 'GB' | 'RU' | 'XK' | 'FR' | 'ES' | 'NL' | 'PL';
export type LanguageCode = 'en' | 'sq' | 'de' | 'it' | 'ru' | 'fr' | 'es' | 'nl' | 'pl';

export interface ContractData {
  userId?: string;
  country: CountryCode;
  language: LanguageCode;
  companyData: {
    name: string;
    address: string;
    cityZip: string;
    repFirstName: string;
    repLastName: string;
    repPosition?: string;
  };
  employeeData: {
    firstName: string;
    lastName: string;
    birthdate: string;
    address: string;
  };
  jobDetails: {
    position: string;
    salary: number;
    salaryType: 'hourly' | 'monthly';
    salaryFormat: 'gross' | 'net';
    weeklyHours: number;
    startDate: string;
    contractType: '1-year' | '2-year' | 'permanent';
    customVacationDays?: number;
    customNoticePeriod?: string;
    customLaws?: string;
  };
  customSections?: any[];
}

export const getCountryRules = (country: CountryCode) => {
  switch (country) {
    case 'DE':
      return { law: 'BGB (Bürgerliches Gesetzbuch)', vacationDays: 24, noticePeriod: '4 weeks', breakRule: '30 minutes after 6 hours' };
    case 'IT':
      return { law: 'CCNL (Contratto Collettivo Nazionale di Lavoro)', vacationDays: 28, noticePeriod: '15 days', breakRule: '10 minutes after 6 hours' };
    case 'AL':
      return { law: 'Kodi i Punës (Labor Code of Albania)', vacationDays: 20, noticePeriod: '1 month', breakRule: '20 minutes' };
    case 'XK':
      return { law: 'Ligji i Punës Nr. 03/L-212 (Kosovo)', vacationDays: 20, noticePeriod: '30 days', breakRule: '30 minutes' };
    case 'GB':
      return { law: 'Employment Rights Act 1996', vacationDays: 28, noticePeriod: '1 week per year of service', breakRule: '20 minutes after 6 hours' };
    case 'RU':
      return { law: 'Labor Code of the Russian Federation (TK RF)', vacationDays: 28, noticePeriod: '2 weeks', breakRule: '30 minutes' };
    case 'FR':
      return { law: 'Code du Travail', vacationDays: 25, noticePeriod: '1 month', breakRule: '20 minutes after 6 hours' };
    case 'ES':
      return { law: 'Estatuto de los Trabajadores', vacationDays: 30, noticePeriod: '15 days', breakRule: '15 minutes after 6 hours' };
    case 'NL':
      return { law: 'Arbeidsomstandighedenwet (Arbowet)', vacationDays: 20, noticePeriod: '1 month', breakRule: '30 minutes after 5.5 hours' };
    case 'PL':
      return { law: 'Kodeks Pracy', vacationDays: 20, noticePeriod: '2 weeks', breakRule: '15 minutes after 6 hours' };
    default:
      return { law: 'Standard Employment Law', vacationDays: 20, noticePeriod: '30 days', breakRule: '30 minutes' };
  }
};
