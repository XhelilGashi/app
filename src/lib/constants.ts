import { CountryCode, LanguageCode } from './types';

export interface CountryConfig {
  code: CountryCode;
  name: Record<LanguageCode, string>;
  language: LanguageCode;
  flag: string;
  laws: Record<LanguageCode, string[]>;
}

export const LANGUAGES = {
  sq: 'Shqip',
  en: 'English',
  de: 'Deutsch',
  it: 'Italiano',
  ru: 'Русский',
  fr: 'Français',
  es: 'Español',
  nl: 'Nederlands',
  pl: 'Polski',
  zh: '中文'
};

export const COUNTRIES: Record<CountryCode, CountryConfig> = {
  AL: {
    code: 'AL',
    name: { sq: 'Shqipëria', en: 'Albania', de: 'Albanien', it: 'Albania', ru: 'Албания', fr: 'Albanie', es: 'Albania', nl: 'Albanië', pl: 'Albania' },
    language: 'sq',
    flag: '🇦🇱',
    laws: {
      sq: ['Kodi i Punës', 'Ligji i Punës', 'Marrëveshjet Kolektive'],
      en: ['Labor Code', 'Labor Law', 'Collective Agreements'],
      de: ['Arbeitsgesetzbuch', 'Arbeitsgesetz', 'Tarifverträge'],
      it: ['Codice del Lavoro', 'Legge sul Lavoro', 'Contratti Collettivi'],
      ru: ['Трудовой кодекс', 'Закон о труде', 'Коллективные договоры'],
      fr: ['Code du travail', 'Loi sur le travail', 'Conventions collectives'],
      es: ['Código de Trabajo', 'Ley de Trabajo', 'Convenios Colectivos'],
      nl: ['Arbeidswetboek', 'Arbeidswet', 'Collectieve Arbeidsovereenkomsten'],
      pl: ['Kodeks Pracy', 'Prawo Pracy', 'Układy Zbiorowe']
    }
  },
  XK: {
    code: 'XK',
    name: { sq: 'Kosova', en: 'Kosovo', de: 'Kosovo', it: 'Kosovo', ru: 'Косово', fr: 'Kosovo', es: 'Kosovo', nl: 'Kosovo', pl: 'Kosowo' },
    language: 'sq',
    flag: '🇽🇰',
    laws: {
      sq: ['Ligji i Punës Nr. 03/L-212', 'Kodi i Punës i Kosovës', 'Udhëzimet Administrative', 'Marrëveshjet Kolektive'],
      en: ['Labor Law No. 03/L-212', 'Labor Code of Kosovo', 'Administrative Instructions', 'Collective Agreements'],
      de: ['Arbeitsgesetz Nr. 03/L-212', 'Arbeitsgesetzbuch des Kosovo', 'Verwaltungsanweisungen', 'Tarifverträge'],
      it: ['Legge sul Lavoro N. 03/L-212', 'Codice del Lavoro del Kosovo', 'Istruzioni Amministrative', 'Contratti Collettivi'],
      ru: ['Закон о труде № 03/L-212', 'Трудовой кодекс Косово', 'Административные инструкции', 'Коллективные договоры'],
      fr: ['Loi sur le travail n° 03/L-212', 'Code du travail du Kosovo', 'Instructions administratives', 'Conventions collectives'],
      es: ['Ley del Trabajo N° 03/L-212', 'Código de Trabajo de Kosovo', 'Instrucciones Administrativas', 'Convenios Colectivos'],
      nl: ['Arbeidswet Nr. 03/L-212', 'Arbeidswetboek van Kosovo', 'Administratieve Instructies', 'Collectieve Arbeidsovereenkomsten'],
      pl: ['Prawo Pracy Nr 03/L-212', 'Kodeks Pracy Kosowa', 'Instrukcje Administracyjne', 'Układy Zbiorowe']
    }
  },
  DE: {
    code: 'DE',
    name: { sq: 'Gjermania', en: 'Germany', de: 'Deutschland', it: 'Germania', ru: 'Германия', fr: 'Allemagne', es: 'Alemania', nl: 'Duitsland', pl: 'Niemcy' },
    language: 'de',
    flag: '🇩🇪',
    laws: {
      sq: ['BGB (Kodi Civil)', 'E Drejta e Punës', 'Ligji i Kohës së Punës', 'Ligji për Mbrojtjen nga Pushimi'],
      en: ['BGB (Civil Code)', 'Labor Law', 'Working Time Act', 'Employment Protection Act'],
      de: ['BGB (Bürgerliches Gesetzbuch)', 'Arbeitsrecht', 'Arbeitszeitgesetz', 'Kündigungsschutzgesetz'],
      it: ['BGB (Codice Civile)', 'Diritto del Lavoro', 'Legge sull\'orario di lavoro', 'Legge sulla protezione contro i licenziamenti'],
      ru: ['BGB (Гражданский кодекс)', 'Трудовое право', 'Закон о рабочем времени', 'Закон о защите от увольнения'],
      fr: ['BGB (Code civil)', 'Droit du travail', 'Loi sur la durée du travail', 'Loi sur la protection de l\'emploi'],
      es: ['BGB (Código Civil)', 'Derecho Laboral', 'Ley de Tiempo de Trabajo', 'Ley de Protección del Empleo'],
      nl: ['BGB (Burgerlijk Wetboek)', 'Arbeidsrecht', 'Arbeidstijdenwet', 'Wet Bescherming Arbeidsverhoudingen'],
      pl: ['BGB (Kodeks Cywilny)', 'Prawo Pracy', 'Ustawa o czasie pracy', 'Ustawa o ochronie przed zwolnieniem']
    }
  },
  IT: {
    code: 'IT',
    name: { sq: 'Italia', en: 'Italy', de: 'Italien', it: 'Italia', ru: 'Италия', fr: 'Italie', es: 'Italia', nl: 'Italië', pl: 'Włochy' },
    language: 'it',
    flag: '🇮🇹',
    laws: {
      sq: ['Kodi Civil', 'E Drejta e Punës', 'Kontratat Kolektive'],
      en: ['Civil Code', 'Labor Law', 'Collective Agreements'],
      de: ['Zivilgesetzbuch', 'Arbeitsrecht', 'Tarifverträge'],
      it: ['Codice Civile', 'Diritto del Lavoro', 'Contratti Collettivi'],
      ru: ['Гражданский кодекс', 'Трудовое право', 'Коллективные договоры'],
      fr: ['Code Civil', 'Droit du travail', 'Conventions collectives'],
      es: ['Código Civil', 'Derecho Laboral', 'Convenios Colectivos'],
      nl: ['Burgerlijk Wetboek', 'Arbeidsrecht', 'Collectieve Arbeidsovereenkomsten'],
      pl: ['Kodeks Cywilny', 'Prawo Pracy', 'Układy Zbiorowe']
    }
  },
  GB: {
    code: 'GB',
    name: { sq: 'Mbretëria e Bashkuar', en: 'United Kingdom', de: 'Großbritannien', it: 'Regno Unito', ru: 'Великобритания', fr: 'Royaume-Uni', es: 'Reino Unido', nl: 'Verenigd Koninkrijk', pl: 'Wielka Brytania' },
    language: 'en',
    flag: '🇬🇧',
    laws: {
      sq: ['Akti i të Drejtave të Punësimit', 'Rregulloret e Kohës së Punës', 'Akti i Barazisë'],
      en: ['Employment Rights Act', 'Working Time Regulations', 'Equality Act'],
      de: ['Arbeitsrechtsgesetz', 'Arbeitszeitvorschriften', 'Gleichstellungsgesetz'],
      it: ['Legge sui diritti di occupazione', 'Normative sull\'orario di lavoro', 'Legge sull\'uguaglianza'],
      ru: ['Закон о правах в области занятости', 'Правила рабочего времени', 'Закон о равенстве'],
      fr: ['Loi sur les droits en matière d\'emploi', 'Règlements sur le temps de travail', 'Loi sur l\'égalité'],
      es: ['Ley de Derechos de Empleo', 'Regulaciones de Tiempo de Trabajo', 'Ley de Igualdad'],
      nl: ['Arbeidsrechten wet', 'Arbeidstijden regelgeving', 'Gelijkheidswet'],
      pl: ['Ustawa o prawach pracowniczych', 'Przepisy o czasie pracy', 'Ustawa o równości']
    }
  },
  RU: {
    code: 'RU',
    name: { sq: 'Rusia', en: 'Russia', de: 'Russland', it: 'Russia', ru: 'Россия', fr: 'Russie', es: 'Rusia', nl: 'Rusland', pl: 'Rosja' },
    language: 'ru',
    flag: '🇷🇺',
    laws: {
      sq: ['Kodi i Punës i Federatës Ruse', 'Rregulloret e Punësimit'],
      en: ['Labor Code of Russian Federation', 'Employment Regulations'],
      de: ['Arbeitsgesetzbuch der Russischen Föderation', 'Beschäftigungsvorschriften'],
      it: ['Codice del Lavoro della Federazione Russa', 'Regolamenti sull\'occupazione'],
      ru: ['Трудовой кодекс Российской Федерации', 'Правила трудоустройства'],
      fr: ['Code du travail de la Fédération de Russie', 'Règlements de l\'emploi'],
      es: ['Código Laboral de la Federación Rusa', 'Normativas de Empleo'],
      nl: ['Arbeidswetboek van de Russische Federatie', 'Arbeidsreglementen'],
      pl: ['Kodeks Pracy Federacji Rosyjskiej', 'Przepisy zatrudnienia']
    }
  },
  FR: {
    code: 'FR',
    name: { sq: 'Franca', en: 'France', de: 'Frankreich', it: 'Francia', ru: 'Франция', fr: 'France', es: 'Francia', nl: 'Frankrijk', pl: 'Francja' },
    language: 'fr',
    flag: '🇫🇷',
    laws: {
      sq: ['Kodi i Punës'],
      en: ['Labor Code'],
      de: ['Arbeitsgesetzbuch'],
      it: ['Codice del Lavoro'],
      ru: ['Трудовой кодекс'],
      fr: ['Code du Travail'],
      es: ['Código de Trabajo'],
      nl: ['Arbeidswetboek'],
      pl: ['Kodeks Pracy']
    }
  },
  ES: {
    code: 'ES',
    name: { sq: 'Spanja', en: 'Spain', de: 'Spanien', it: 'Spagna', ru: 'Испания', fr: 'Espagne', es: 'España', nl: 'Spanje', pl: 'Hiszpania' },
    language: 'es',
    flag: '🇪🇸',
    laws: {
      sq: ['Statuti i Punëtorëve'],
      en: ['Workers Statute'],
      de: ['Arbeitnehmerstatut'],
      it: ['Statuto dei Lavoratori'],
      ru: ['Статут трудящихся'],
      fr: ['Statut des travailleurs'],
      es: ['Estatuto de los Trabajadores'],
      nl: ['Werknemersstatuut'],
      pl: ['Statut Pracowników']
    }
  },
  NL: {
    code: 'NL',
    name: { sq: 'Holanda', en: 'Netherlands', de: 'Niederlande', it: 'Paesi Bassi', ru: 'Нидерланды', fr: 'Pays-Bas', es: 'Países Bajos', nl: 'Nederland', pl: 'Holandia' },
    language: 'nl',
    flag: '🇳🇱',
    laws: {
      sq: ['Ligji i Punës'],
      en: ['Labor Law'],
      de: ['Arbeitsgesetz'],
      it: ['Legge sul Lavoro'],
      ru: ['Закон о труде'],
      fr: ['Loi sur le travail'],
      es: ['Ley de Trabajo'],
      nl: ['Arbeidsomstandighedenwet'],
      pl: ['Prawo Pracy']
    }
  },
  PL: {
    code: 'PL',
    name: { sq: 'Polonia', en: 'Poland', de: 'Polen', it: 'Polonia', ru: 'Польша', fr: 'Pologne', es: 'Polonia', nl: 'Polen', pl: 'Polska' },
    language: 'pl',
    flag: '🇵🇱',
    laws: {
      sq: ['Kodi i Punës'],
      en: ['Labor Code'],
      de: ['Arbeitsgesetzbuch'],
      it: ['Codice del Lavoro'],
      ru: ['Трудовой кодекс'],
      fr: ['Code du Travail'],
      es: ['Código de Trabajo'],
      nl: ['Arbeidswetboek'],
      pl: ['Kodeks Pracy']
    }
  }
};
