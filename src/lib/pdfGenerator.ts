import jsPDF from 'jspdf';
import { addYears, subDays, format } from 'date-fns';
import { ContractData, getCountryRules, LanguageCode } from './types';
import { COUNTRIES } from './constants';

export interface Section {
  title: string;
  content: string;
  filename: string;
  isSignature?: boolean;
  signatureLabels?: {
    date: string;
    employer: string;
    employee: string;
  };
}

const CONTRACT_TRANSLATIONS: Record<LanguageCode, any> = {
  en: {
    sec1Title: '1. Introduction',
    sec2Title: '2. Job Title and Duties',
    sec3Title: '3. Hours of Work',
    sec4Title: '4. Remuneration',
    sec5Title: '5. Holidays',
    sec6Title: '6. Notice of Termination',
    sec7Title: '7. Confidential Information',
    sec8Title: '8. Governing Law',
    sec9Title: '9. Signatures',
    intro: '{{title}}\n\nBetween:\n\nEmployer: {{cName}}\nAddress: {{cAddress}}, {{cCityZip}}\nRepresented by: {{cRepName}}{{cRepPosition}}\n\nAnd\n\nEmployee: {{eName}}\nDate of Birth: {{eBirthdate}}\nAddress: {{eAddress}}\n\nThis employment contract is established according to the provisions of {{law}}.\n\n{{durationIntro}}',
    duties: 'You are employed as a {{position}} starting on {{startDate}}.\n\nYou are expected to perform all duties reasonably expected of your position and to comply with all lawful employer instructions.',
    hours: 'Your normal working hours are {{weeklyHours}} hours per week.\n\nYou are entitled to an uninterrupted rest break of {{breakRule}}. You may be required to work limited overtime when necessary for the needs of the business.',
    remuneration: 'Your {{salaryFormat}} salary is {{salary}} per {{salaryType}}.\n\nPayment will be made in arrears subject to applicable deductions and taxes.',
    holidays: 'You are entitled to {{vacDays}} days paid annual leave.\n\nHoliday dates must be agreed in advance with your manager.',
    termination: 'The notice period for termination is {{notice}}.\n\nSummary dismissal without notice applies in cases of gross misconduct.',
    confidentiality: 'During and after your employment, you must not disclose any trade secrets or other confidential information relating to the employer or any of its clients.',
    governingLaw: 'This agreement is governed by the laws of the applicable jurisdiction, specifically {{law}}.\n\n{{durationLegal}}\nAny disputes will be subjected to the competent courts.',
    signatures: 'By signing below, you agree to all 9 terms and conditions set out in this document.',
    permIntro: 'This employment contract is for an unlimited (permanent) duration.',
    fixedIntro: 'This is a fixed-term contract which will terminate on {{endDate}}.',
    permLegal: 'This agreement has an unlimited duration.',
    fixedLegal: 'As a fixed-term agreement, employment concludes on {{endDate}} automatically.',
    sigDate: 'Date',
    sigEmp: 'Employer',
    sigEmployee: 'Employee',
    salaryFormatNet: 'net',
    salaryFormatGross: 'gross',
    salaryTypeHr: 'hour',
    salaryTypeMo: 'month',
    pageOf: 'Section {{current}} of {{total}} - Strictly Confidential'
  },
  sq: {
    sec1Title: '1. Hyrje',
    sec2Title: '2. Përshkrimi i Punës',
    sec3Title: '3. Orari i Punës',
    sec4Title: '4. Paga',
    sec5Title: '5. Pushimet',
    sec6Title: '6. Zgjidhja e Kontratës',
    sec7Title: '7. Konfidencialiteti',
    sec8Title: '8. Dispozita Ligjore',
    sec9Title: '9. Nënshkrimet',
    intro: '{{title}}\n\nMidis:\n\nKOMPANISË: {{cName}}\nAdresa: {{cAddress}}, {{cCityZip}}\nPërfaqësuesi: {{cRepName}}{{cRepPosition}}\n\nDhe\n\nPUNËMARRËSIT: {{eName}}\nDatëlindja: {{eBirthdate}}\nAdresa: {{eAddress}}\n\nPalët lidhin këtë kontratë pune referuar {{law}}.\n\n{{durationIntro}}',
    duties: 'Punëmarrësi punësohet në pozicionin: {{position}}, duke filluar nga data {{startDate}}.\n\nPunëmarrësi detyrohet të zbatojë me kujdes dhe profesionalizëm detyrat e përcaktuara nga Punëdhënësi.',
    hours: 'Orari normal i punës është {{weeklyHours}} orë në javë.\n\nSipas ligjit, punëmarrësi ka të drejtë për një pushim të detyrueshëm prej {{breakRule}}.',
    remuneration: 'Paga {{salaryFormat}} e përcaktuar është {{salary}} në {{salaryType}}.\n\nNga paga do të mbahen kontributet e sigurimeve dhe tatimet sipas legjislacionit në fuqi.',
    holidays: 'Punëmarrësi gëzon të drejtën e pushimit vjetor të paguar prej {{vacDays}} ditë pune në vit.\n\nPushimi merret me marrëveshje paraprake miratuar nga punëdhënësi.',
    termination: 'Zgjidhja e kontratës nga secila palë mund të bëhet duke respektuar afatin e njoftimit prej {{notice}}.',
    confidentiality: 'Punëmarrësi detyrohet të ruajë sekretin profesional dhe të dhënat e kompanisë.',
    governingLaw: 'Kontrata bazohet në {{law}}.\n\n{{durationLegal}}\nÇdo mosmarrëveshje i kalon për gjykim Gjykatës Kompetente.',
    signatures: 'Kjo kontratë u lexua dhe u miratua plotësisht nga palët në të 9 seksionet e saj.',
    permIntro: 'Kjo kontratë është lidhur për një periudhë me kohëzgjatje të pacaktuar (pa afat).',
    fixedIntro: 'Kjo kontratë është me afat të caktuar dhe përfundon më {{endDate}}.',
    permLegal: 'Kohëzgjatja e kontratës është e pacaktuar.',
    fixedLegal: 'Si kontratë me afat të caktuar, kjo kontratë skadon më {{endDate}} automatikisht.',
    sigDate: 'Data',
    sigEmp: 'Punëdhënësi',
    sigEmployee: 'Punëmarrësi',
    salaryFormatNet: 'neto',
    salaryFormatGross: 'bruto',
    salaryTypeHr: 'orë',
    salaryTypeMo: 'muaj',
    pageOf: 'Seksioni {{current}} nga {{total}} - Rreptësisht Konfidenciale'
  },
  de: {
    sec1Title: '1. Einleitung',
    sec2Title: '2. Tätigkeit und Aufgaben',
    sec3Title: '3. Arbeitszeit und Pausen',
    sec4Title: '4. Vergütung',
    sec5Title: '5. Urlaub',
    sec6Title: '6. Kündigung',
    sec7Title: '7. Verschwiegenheitspflicht',
    sec8Title: '8. Schlussbestimmungen',
    sec9Title: '9. Unterschriften',
    intro: '{{title}}\n\nZwischen:\n\nArbeitgeber: {{cName}}\nAdresse: {{cAddress}}, {{cCityZip}}\nVertreten durch: {{cRepName}}{{cRepPosition}}\n\nUnd\n\nArbeitnehmer: {{eName}}\nGeburtsdatum: {{eBirthdate}}\nWohnhaft in: {{eAddress}}\n\nwird folgender Arbeitsvertrag nach den Bestimmungen des {{law}} geschlossen.\n\n{{durationIntro}}',
    duties: 'Der Arbeitnehmer wird ab dem {{startDate}} als {{position}} eingestellt.\n\nDer Arbeitnehmer verpflichtet sich, die ihm übertragenen Aufgaben sorgfältig auszuführen.',
    hours: 'Die regelmäßige wöchentliche Arbeitszeit beträgt {{weeklyHours}} Stunden.\n\nEs ist eine Ruhepause einzulegen ({{breakRule}}).',
    remuneration: 'Der Arbeitnehmer erhält eine {{salaryFormat}} in Höhe von {{salary}} pro {{salaryType}}.\n\nSteuern und Sozialversicherungsbeiträge werden gesetzeskonform einbehalten.',
    holidays: 'Der vereinbarte Urlaub beträgt {{vacDays}} Werktage pro Kalenderjahr.\n\nDer Urlaubszeitpunkt ist in Absprache mit dem Arbeitgeber festzulegen.',
    termination: 'Das Arbeitsverhältnis kann mit einer Frist von {{notice}} gekündigt werden.',
    confidentiality: 'Der Arbeitnehmer verpflichtet sich, über alle vertraulichen Angelegenheiten, Stillschweigen zu bewahren.',
    governingLaw: 'Dieser Vertrag unterliegt den geltenden Gesetzen ({{law}}).\n\n{{durationLegal}}\nZusätze bedürfen der Schriftform.',
    signatures: 'Mit ihrer Unterschrift bestätigen beide Parteien, den vollständigen Inhalt dieses bestehend aus 9 Abschnitten gelesen und akzeptiert zu haben.',
    permIntro: 'Das Arbeitsverhältnis wird auf unbestimmte Zeit geschlossen.',
    fixedIntro: 'Das Arbeitsverhältnis ist befristet und endet am {{endDate}}.',
    permLegal: 'Dieser Vertrag hat eine unbegrenzte Laufzeit.',
    fixedLegal: 'Endet dieses Arbeitsverhältnis zum {{endDate}} automatisch.',
    sigDate: 'Datum',
    sigEmp: 'Arbeitgeber',
    sigEmployee: 'Arbeitnehmer',
    salaryFormatNet: 'Nettovergütung',
    salaryFormatGross: 'Bruttovergütung',
    salaryTypeHr: 'Stunde',
    salaryTypeMo: 'Monat',
    pageOf: 'Abschnitt {{current}} von {{total}} - Streng Vertraulich'
  },
  it: {
    sec1Title: '1. Introduzione',
    sec2Title: '2. Mansioni',
    sec3Title: '3. Orario di Lavoro',
    sec4Title: '4. Retribuzione',
    sec5Title: '5. Ferie e Permessi',
    sec6Title: '6. Risoluzione',
    sec7Title: '7. Riservatezza',
    sec8Title: '8. Disposizioni Finali',
    sec9Title: '9. Firme',
    intro: '{{title}}\n\nTra:\n\nSocietà: {{cName}}\nSede: {{cAddress}}, {{cCityZip}}\nRappresentata da: {{cRepName}}{{cRepPosition}}\n\nE\n\nDipendente: {{eName}}\nData di nascita: {{eBirthdate}}\nResidente in: {{eAddress}}\n\nLe parti stipulano il presente contratto regolato dal {{law}}.\n\n{{durationIntro}}',
    duties: 'A decorrere dal {{startDate}}, il dipendente è assunto come {{position}}.\n\nIl dipendente si impegna a svolgere le mansioni affidate con diligenza.',
    hours: 'L\'orario di lavoro ordinario è di {{weeklyHours}} ore settimanali.\n\nPausa garantita di almeno {{breakRule}}.',
    remuneration: 'La retribuzione {{salaryFormat}} concordata è pari a {{salary}} al {{salaryType}}.\n\nLo stipendio sarà assoggettato alle trattenute previste.',
    holidays: 'Il dipendente ha diritto a {{vacDays}} giorni di ferie retribuite.\n\nIl godimento delle ferie dovrà essere concordato.',
    termination: 'Il preavviso per la risoluzione è di {{notice}}.',
    confidentiality: 'Il dipendente si impegna a mantenere l\'obbligo di riservatezza e fedeltà.',
    governingLaw: 'Si fa rinvio alle norme del {{law}}.\n\n{{durationLegal}}\nOgni modifica dovrà avvenire in forma scritta.',
    signatures: 'Letto, confermato e sottoscritto in 9 sezioni distinte.',
    permIntro: 'Il presente contratto è stipulato a tempo indeterminato.',
    fixedIntro: 'Il presente contratto è a tempo determinato e scadrà il {{endDate}}.',
    permLegal: 'Della durata illimitata.',
    fixedLegal: 'Si estinguerà automaticamente il {{endDate}}.',
    sigDate: 'Data',
    sigEmp: 'Datore di Lavoro',
    sigEmployee: 'Dipendente',
    salaryFormatNet: 'netta',
    salaryFormatGross: 'lorda',
    salaryTypeHr: 'ora',
    salaryTypeMo: 'mese',
    pageOf: 'Sezione {{current}} di {{total}} - Strettamente Confidenziale'
  },
  ru: {
    sec1Title: '1. Общие положения',
    sec2Title: '2. Трудовая функция',
    sec3Title: '3. Режим рабочего времени',
    sec4Title: '4. Оплата труда',
    sec5Title: '5. Время отдыха',
    sec6Title: '6. Прекращение договора',
    sec7Title: '7. Коммерческая тайна',
    sec8Title: '8. Заключительные положения',
    sec9Title: '9. Подписи сторон',
    intro: '{{title}}\n\nМежду:\n\nРаботодатель: {{cName}}\nАдрес: {{cAddress}}, {{cCityZip}}\nВ лице: {{cRepName}}{{cRepPosition}}\n\nИ\n\nРаботник: {{eName}}\nДата рождения: {{eBirthdate}}\nАдрес: {{eAddress}}\n\nСтороны заключили настоящий трудовой договор в соответствии с {{law}}.\n\n{{durationIntro}}',
    duties: 'Работник принимается на должность: {{position}}.\nДата начала работы: {{startDate}}.\nРаботник обязуется добросовестно выполнять обязанности.',
    hours: 'Рабочая неделя: {{weeklyHours}} часов.\n\nПерерыв: {{breakRule}}.',
    remuneration: 'Устанавливается {{salaryFormat}} заработная плата {{salary}} в {{salaryType}}.\n\nНалоги и взносы удерживаются согласно закону.',
    holidays: 'Ежегодный оплачиваемый отпуск: {{vacDays}} дней.\n\nОтпуск предоставляется по графику.',
    termination: 'Срок письменного предупреждения об увольнении - не позднее чем за {{notice}}.',
    confidentiality: 'Работник обязуется не разглашать охраняемую тайну компании.',
    governingLaw: 'Договор регулируется: {{law}}.\n\n{{durationLegal}}',
    signatures: 'Договор составлен в двух экземплярах (из 9 частей), по одному для каждой из сторон.',
    permIntro: 'Трудовой договор заключается на неопределенный срок.',
    fixedIntro: 'Срочный договор. Окончание срока: {{endDate}}.',
    permLegal: 'Продолжительность настоящего договора неограничена.',
    fixedLegal: 'Договор автоматически прекращается {{endDate}}.',
    sigDate: 'Дата',
    sigEmp: 'Работодатель',
    sigEmployee: 'Работник',
    salaryFormatNet: 'чистая (нетто)',
    salaryFormatGross: 'грязная (брутто)',
    salaryTypeHr: 'час',
    salaryTypeMo: 'месяц',
    pageOf: 'Раздел {{current}} из {{total}} - Строго конфиденциально'
  },
  fr: {
    sec1Title: '1. Introduction',
    sec2Title: '2. Fonction et tâches',
    sec3Title: '3. Temps de travail',
    sec4Title: '4. Rémunération',
    sec5Title: '5. Congés',
    sec6Title: '6. Résiliation',
    sec7Title: '7. Confidentialité',
    sec8Title: '8. Droit applicable',
    sec9Title: '9. Signatures',
    intro: '{{title}}\n\nEntre:\n\nEmployeur: {{cName}}\nAdresse: {{cAddress}}, {{cCityZip}}\nReprésenté par: {{cRepName}}{{cRepPosition}}\n\nEt\n\nEmployé: {{eName}}\nDate de naissance: {{eBirthdate}}\nAdresse: {{eAddress}}\n\nCe contrat de travail est établi conformément aux dispositions de {{law}}.\n\n{{durationIntro}}',
    duties: 'Vous êtes employé en tant que {{position}} à partir du {{startDate}}.\n\nVous êtes tenu de remplir toutes vos tâches de manière diligente.',
    hours: 'Vos heures de travail normales sont de {{weeklyHours}} heures par semaine.\n\nVous avez droit à une pause de {{breakRule}}.',
    remuneration: 'Votre salaire {{salaryFormat}} est de {{salary}} par {{salaryType}}.\n\nLe paiement sera effectué sous réserve des déductions applicables.',
    holidays: 'Vous avez droit à {{vacDays}} jours de congés payés par an.',
    termination: 'Le délai de préavis pour la résiliation est de {{notice}}.',
    confidentiality: 'Pendant et après votre emploi, vous ne devez divulguer aucun secret d\'affaires.',
    governingLaw: 'Cet accord est régi par les lois en vigueur, spécifiquement {{law}}.\n\n{{durationLegal}}',
    signatures: 'En signant ci-dessous, vous acceptez toutes les 9 conditions énoncées dans le présent document.',
    permIntro: 'Ce contrat de travail est d\'une durée indéterminée (CDI).',
    fixedIntro: 'Il s\'agit d\'un contrat à durée déterminée (CDD) qui se terminera le {{endDate}}.',
    permLegal: 'Cet accord a une durée illimitée.',
    fixedLegal: 'En tant qu\'accord à durée déterminée, l\'emploi se termine automatiquement le {{endDate}}.',
    sigDate: 'Date',
    sigEmp: 'Employeur',
    sigEmployee: 'Employé',
    salaryFormatNet: 'net',
    salaryFormatGross: 'brut',
    salaryTypeHr: 'heure',
    salaryTypeMo: 'mois',
    pageOf: 'Section {{current}} sur {{total}} - Strictement Confidentiel'
  },
  es: {
    sec1Title: '1. Introducción',
    sec2Title: '2. Puesto y Obligaciones',
    sec3Title: '3. Horario de Trabajo',
    sec4Title: '4. Remuneración',
    sec5Title: '5. Vacaciones',
    sec6Title: '6. Terminación',
    sec7Title: '7. Confidencialidad',
    sec8Title: '8. Ley Aplicable',
    sec9Title: '9. Firmas',
    intro: '{{title}}\n\nEntre:\n\nEmpleador: {{cName}}\nDirección: {{cAddress}}, {{cCityZip}}\nRepresentado por: {{cRepName}}{{cRepPosition}}\n\nY\n\nEmpleado: {{eName}}\nFecha de nacimiento: {{eBirthdate}}\nDirección: {{eAddress}}\n\nEste contrato de trabajo se regirá por las disposiciones de {{law}}.\n\n{{durationIntro}}',
    duties: 'Está empleado como {{position}} a partir del {{startDate}}.\n\nSe espera que desempeñe todas sus funciones de manera diligente.',
    hours: 'Su horario laboral normal es de {{weeklyHours}} horas por semana.\n\nTiene derecho a un descanso de {{breakRule}}.',
    remuneration: 'Su salario {{salaryFormat}} es de {{salary}} por {{salaryType}}.\n\nEl pago se realizará sujeto a las deducciones aplicables.',
    holidays: 'Tiene derecho a {{vacDays}} días de vacaciones anuales pagadas.',
    termination: 'El plazo de preaviso para la rescisión es de {{notice}}.',
    confidentiality: 'Durante y después de su empleo, no debe revelar ninguna información confidencial.',
    governingLaw: 'Este acuerdo se rige por la jurisdicción aplicable, específicamente {{law}}.\n\n{{durationLegal}}',
    signatures: 'Al firmar a continuación, acepta los 9 términos y condiciones establecidos.',
    permIntro: 'Este contrato de trabajo es de duración indefinida.',
    fixedIntro: 'Se trata de un contrato de duración determinada que finalizará el {{endDate}}.',
    permLegal: 'Este acuerdo tiene una duración ilimitada.',
    fixedLegal: 'Como acuerdo de duración determinada, el empleo concluye el {{endDate}} automáticamente.',
    sigDate: 'Fecha',
    sigEmp: 'Empleador',
    sigEmployee: 'Empleado',
    salaryFormatNet: 'neto',
    salaryFormatGross: 'bruto',
    salaryTypeHr: 'hora',
    salaryTypeMo: 'mes',
    pageOf: 'Sección {{current}} de {{total}} - Estrictamente Confidencial'
  },
  nl: {
    sec1Title: '1. Inleiding',
    sec2Title: '2. Functie en Taken',
    sec3Title: '3. Werktijden',
    sec4Title: '4. Beloning',
    sec5Title: '5. Vakantie',
    sec6Title: '6. Beëindiging',
    sec7Title: '7. Vertrouwelijkheid',
    sec8Title: '8. Toepasselijk Recht',
    sec9Title: '9. Handtekeningen',
    intro: '{{title}}\n\nTussen:\n\nWerkgever: {{cName}}\nAdres: {{cAddress}}, {{cCityZip}}\nVertegenwoordigd door: {{cRepName}}{{cRepPosition}}\n\nEn\n\nWerknemer: {{eName}}\nGeboortedatum: {{eBirthdate}}\nAdres: {{eAddress}}\n\nDeze arbeidsovereenkomst wordt beheerst door {{law}}.\n\n{{durationIntro}}',
    duties: 'U bent in dienst als {{position}} met ingang van {{startDate}}.\n\nEr wordt verwacht dat u uw taken zorgvuldig uitvoert.',
    hours: 'Uw normale werktijden zijn {{weeklyHours}} uur per week.\n\nU heeft recht op een pauze van {{breakRule}}.',
    remuneration: 'Uw {{salaryFormat}} salaris is {{salary}} per {{salaryType}}.\n\nBetaling vindt plaats met inachtneming van de wettelijke inhoudingen.',
    holidays: 'U heeft recht op {{vacDays}} dagen betaalde vakantie per jaar.',
    termination: 'De opzegtermijn voor beëindiging is {{notice}}.',
    confidentiality: 'U dient zich te onthouden van het openbaar maken van vertrouwelijke bedrijfsinformatie.',
    governingLaw: 'Deze overeenkomst wordt beheerst door {{law}}.\n\n{{durationLegal}}',
    signatures: 'Door hieronder te tekenen, gaat u akkoord met alle 9 algemene voorwaarden in dit document.',
    permIntro: 'Deze arbeidsovereenkomst is voor onbepaalde tijd.',
    fixedIntro: 'Dit is een arbeidsovereenkomst voor bepaalde tijd die eindigt op {{endDate}}.',
    permLegal: 'Deze overeenkomst heeft een onbeperkte duur.',
    fixedLegal: 'Als overeenkomst voor bepaalde tijd eindigt de arbeidsovereenkomst automatisch op {{endDate}}.',
    sigDate: 'Datum',
    sigEmp: 'Werkgever',
    sigEmployee: 'Werknemer',
    salaryFormatNet: 'netto',
    salaryFormatGross: 'bruto',
    salaryTypeHr: 'uur',
    salaryTypeMo: 'maand',
    pageOf: 'Sectie {{current}} van {{total}} - Strikt Vertrouwelijk'
  },
  pl: {
    sec1Title: '1. Wstęp',
    sec2Title: '2. Stanowisko i Obowiązki',
    sec3Title: '3. Czas Pracy',
    sec4Title: '4. Wynagrodzenie',
    sec5Title: '5. Urlop',
    sec6Title: '6. Wypowiedzenie',
    sec7Title: '7. Poufność',
    sec8Title: '8. Prawo Właściwe',
    sec9Title: '9. Podpisy',
    intro: '{{title}}\n\nPomiędzy:\n\nPracodawcą: {{cName}}\nAdres: {{cAddress}}, {{cCityZip}}\nReprezentowanym przez: {{cRepName}}{{cRepPosition}}\n\nA\n\nPracownikiem: {{eName}}\nData urodzenia: {{eBirthdate}}\nAdres: {{eAddress}}\n\nNiniejsza umowa o pracę podlega przepisom {{law}}.\n\n{{durationIntro}}',
    duties: 'Pracownik zatrudniony jest na stanowisku {{position}} od dnia {{startDate}}.\n\nPracownik ma obowiązek rzetelnie wykonywać swoje obowiązki.',
    hours: 'Normalny czas pracy wynosi {{weeklyHours}} godzin tygodniowo.\n\nPracownikowi przysługuje przerwa: {{breakRule}}.',
    remuneration: '{{salaryFormat}} wynagrodzenie wynosi {{salary}} za {{salaryType}}.\n\nWynagrodzenie podlega obowiązującym potrąceniom i podatkom.',
    holidays: 'Pracownikowi przysługuje {{vacDays}} dni płatnego urlopu wypoczynkowego.',
    termination: 'Okres wypowiedzenia umowy wynosi {{notice}}.',
    confidentiality: 'W trakcie trwania stosunku pracy i po jego ustaniu, pracownik nie może naruszać tajemnicy przedsiębiorstwa.',
    governingLaw: 'Niniejsza umowa podlega przepisom prawa polskiego, w szczególności {{law}}.\n\n{{durationLegal}}',
    signatures: 'Podpisując poniżej, zgadzasz się na wszystkie 9 warunków.',
    permIntro: 'Jest to umowa o pracę na czas nieokreślony.',
    fixedIntro: 'Jest to umowa na czas określony, która ulega rozwiązaniu w dniu {{endDate}}.',
    permLegal: 'Umowa ta ma charakter bezterminowy.',
    fixedLegal: 'Jako umowa na czas określony, ulega automatycznemu rozwiązaniu z dniem {{endDate}}.',
    sigDate: 'Data',
    sigEmp: 'Pracodawca',
    sigEmployee: 'Pracownik',
    salaryFormatNet: 'Netto',
    salaryFormatGross: 'Brutto',
    salaryTypeHr: 'godzinę',
    salaryTypeMo: 'miesiąc',
    pageOf: 'Sekcja {{current}} z {{total}} - Ściśle Poufne'
  }
};

const interpolate = (str: string, values: Record<string, string>) => {
  return str.replace(/{{(\w+)}}/g, (_, key) => values[key] || '');
};

export const getContractSections = (data: ContractData, documentTitle: string): Section[] => {
  if (data.customSections && data.customSections.length > 0) {
    return data.customSections;
  }

  const { companyData: c, employeeData: e, jobDetails: j, country, language } = data;
  
  // Use selected language, fallback to 'en'
  const t = CONTRACT_TRANSLATIONS[language as LanguageCode] || CONTRACT_TRANSLATIONS['en'];
  const isHourly = j.salaryType === 'hourly';
  const rules = getCountryRules(country);
  const vacDays = j.customVacationDays || rules.vacationDays;
  const countryConfig = COUNTRIES[country];
  const localizedLaws = countryConfig.laws[language as LanguageCode] || countryConfig.laws[countryConfig.language];
  const lawTitle = Array.isArray(localizedLaws) ? localizedLaws.join(', ') : rules.law;
  const law = j.customLaws || lawTitle;
  const notice = j.customNoticePeriod || rules.noticePeriod;
  const breakRule = rules.breakRule;
  
  let endDate = '';
  if (j.contractType === '1-year') endDate = format(subDays(addYears(new Date(j.startDate), 1), 1), 'dd.MM.yyyy');
  else if (j.contractType === '2-year') endDate = format(subDays(addYears(new Date(j.startDate), 2), 1), 'dd.MM.yyyy');

  const durationIntro = j.contractType === 'permanent' ? t.permIntro : interpolate(t.fixedIntro, { endDate });
  const durationLegal = j.contractType === 'permanent' ? t.permLegal : interpolate(t.fixedLegal, { endDate });

  return [
    {
      title: t.sec1Title,
      filename: '01_Intro.pdf',
      content: interpolate(t.intro, {
        title: documentTitle.toUpperCase(),
        cName: c.name,
        cAddress: c.address,
        cCityZip: c.cityZip,
        cRepName: `${c.repFirstName} ${c.repLastName}`,
        cRepPosition: c.repPosition ? ` (${c.repPosition})` : '',
        eName: `${e.firstName} ${e.lastName}`,
        eBirthdate: e.birthdate,
        eAddress: e.address,
        law,
        durationIntro
      })
    },
    {
      title: t.sec2Title,
      filename: '02_Duties.pdf',
      content: interpolate(t.duties, {
        position: j.position,
        startDate: j.startDate
      })
    },
    {
      title: t.sec3Title,
      filename: '03_Hours.pdf',
      content: interpolate(t.hours, {
        weeklyHours: j.weeklyHours.toString(),
        breakRule
      })
    },
    {
      title: t.sec4Title,
      filename: '04_Remuneration.pdf',
      content: interpolate(t.remuneration, {
        salaryFormat: j.salaryFormat === 'net' ? t.salaryFormatNet : t.salaryFormatGross,
        salary: j.salary.toString(),
        salaryType: isHourly ? t.salaryTypeHr : t.salaryTypeMo
      })
    },
    {
      title: t.sec5Title,
      filename: '05_Holidays.pdf',
      content: interpolate(t.holidays, {
        vacDays: vacDays.toString()
      })
    },
    {
      title: t.sec6Title,
      filename: '06_Termination.pdf',
      content: interpolate(t.termination, { notice })
    },
    {
      title: t.sec7Title,
      filename: '07_Confidentiality.pdf',
      content: t.confidentiality
    },
    {
      title: t.sec8Title,
      filename: '08_GoverningLaw.pdf',
      content: interpolate(t.governingLaw, { law, durationLegal })
    },
    {
      title: t.sec9Title,
      filename: '09_Signatures.pdf',
      content: t.signatures,
      isSignature: true,
      signatureLabels: { date: t.sigDate, employer: t.sigEmp, employee: t.sigEmployee }
    }
  ];
};

export const renderSectionsToPage = (doc: jsPDF, sections: Section[], data: ContractData, pageIndex: number, totalPages: number) => {
  doc.setFont("helvetica", "normal");
  
  doc.setLineWidth(0.3);
  doc.setDrawColor(180, 180, 180);
  doc.rect(15, 15, 180, 267);

  doc.setFontSize(10);
  doc.setTextColor(150, 150, 150);
  doc.text(`Page 1 of 1 | ${data.companyData.name} - ${data.employeeData.firstName} ${data.employeeData.lastName}`, 20, 22);
  
  let startY = 35; // Initial start Y for the first section on this page

  for (let s = 0; s < sections.length; s++) {
    const section = sections[s];
    
    doc.setFontSize(14);
    doc.setTextColor(20, 20, 20);
    doc.setFont("helvetica", "bold");
    doc.text(section.title, 20, startY);
    
    doc.setLineWidth(0.5);
    doc.setDrawColor(40, 40, 40);
    doc.line(20, startY + 2, 190, startY + 2);

    doc.setFontSize(11);
    doc.setTextColor(40, 40, 40);
    doc.setFont("helvetica", "normal");
    
    const splitText = doc.splitTextToSize(section.content, 170);
    doc.text(splitText, 20, startY + 12, { lineHeightFactor: 1.5 });
    
    startY = startY + 12 + (splitText.length * 5) + 8; // Calculate next startY

    if (section.isSignature && section.signatureLabels) {
      startY += 5; // Add a bit of gap
      const employerFullName = `${data.companyData.repFirstName} ${data.companyData.repLastName}`;
      const employeeFullName = `${data.employeeData.firstName} ${data.employeeData.lastName}`;
      
      const localeStr = data.language === 'sq' ? 'sq-AL' : data.language; 
      const formattedDate = new Intl.DateTimeFormat(localeStr, { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      }).format(new Date());

      doc.setFont("helvetica", "bold");
      const dateLabelText = `${section.signatureLabels.date}: `;
      doc.text(dateLabelText, 20, startY);
      doc.setFont("helvetica", "normal");
      doc.text(formattedDate, 20 + doc.getTextWidth(dateLabelText), startY);

      const empX = 20;
      const workX = 110;
      const sigLineY = startY + 25;
      const underline = "________________________________";
      
      doc.text(underline, empX, sigLineY);
      doc.text(underline, workX, sigLineY);
      
      doc.setFont("helvetica", "bold");
      doc.text(employerFullName, empX, sigLineY + 6);
      doc.text(employeeFullName, workX, sigLineY + 6);
      
      doc.setFont("helvetica", "normal");
      doc.text(section.signatureLabels.employer, empX, sigLineY + 12);
      doc.text(section.signatureLabels.employee, workX, sigLineY + 12);
      
      startY = sigLineY + 20;
    }
    
    startY += 8; // Space between sections
  }

  const t = CONTRACT_TRANSLATIONS[data.language as LanguageCode] || CONTRACT_TRANSLATIONS['en'];
  const footerText = interpolate(t.pageOf, { current: (pageIndex + 1).toString(), total: totalPages.toString() });
  
  doc.setFontSize(9);
  doc.setTextColor(150, 150, 150);
  doc.text(footerText, 20, 275);
};

export const generateAndDownloadPdfs = async (data: ContractData, documentTitle: string) => {
  const sections = getContractSections(data, documentTitle);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  
  const itemsPerPage = 3;
  const totalPages = Math.ceil(sections.length / itemsPerPage);

  for (let i = 0; i < totalPages; i++) {
    if (i > 0) doc.addPage();
    const group = sections.slice(i * itemsPerPage, (i + 1) * itemsPerPage);
    renderSectionsToPage(doc, group, data, i, totalPages);
  }

  doc.save(`${documentTitle}_${data.country}_${data.employeeData.firstName}_${data.employeeData.lastName}.pdf`);
};

export const generateCombinedPdfDataUri = async (data: ContractData, documentTitle: string): Promise<string> => {
  const sections = getContractSections(data, documentTitle);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const itemsPerPage = 3;
  const totalPages = Math.ceil(sections.length / itemsPerPage);

  for (let i = 0; i < totalPages; i++) {
    if (i > 0) doc.addPage();
    const group = sections.slice(i * itemsPerPage, (i + 1) * itemsPerPage);
    renderSectionsToPage(doc, group, data, i, totalPages);
  }

  return doc.output('datauristring');
};
