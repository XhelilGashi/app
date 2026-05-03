const fs = require('fs');

const enContract = {
  contractSection1Title: '1. Introduction',
  contractSection1Content: '{{title}}\n\nBetween:\n\nEmployer: {{companyName}}\nAddress: {{companyAddress}}, {{companyCity}}\nRepresented by: {{repName}} ({{repRole}})\n\nAnd\n\nEmployee: {{empName}}\nDate of Birth: {{empBirth}}\nAddress: {{empAddress}}\n\nThis agreement is governed by the laws of {{country}}.\n\n{{durationText}}',
  contractSection2Title: '2. Job Title and Duties',
  contractSection2Content: 'You are employed as a {{position}} starting {{startDate}}.\n\nYou are expected to perform your duties diligently.',
  contractSection3Title: '3. Hours of Work',
  contractSection3Content: 'Your normal working hours are {{weeklyHours}} hours per week.\n\nRest break: {{breakRule}}.',
  contractSection4Title: '4. Remuneration',
  contractSection4Content: 'Your {{salaryFormat}} salary is {{salary}} per {{salaryType}}.',
  contractSection5Title: '5. Holidays',
  contractSection5Content: 'You are entitled to {{vacationDays}} days of paid annual leave.',
  contractSection6Title: '6. Notice of Termination',
  contractSection6Content: 'Notice period: {{noticePeriod}}.',
  contractSection7Title: '7. Confidentiality',
  contractSection7Content: 'You must not disclose confidential information.',
  contractSection8Title: '8. Governing Law',
  contractSection8Content: 'This agreement is governed by {{law}}.\n\n{{legalText}}',
  contractSection9Title: '9. Signatures',
  contractSection9Content: 'Signatures.',
  durationIntroPerm: 'This is a permanent contract.',
  durationIntroFixed: 'This is a fixed-term contract ending {{endDate}}.',
  durationLegalPerm: 'Unlimited duration.',
  durationLegalFixed: 'Automatically concludes on {{endDate}}.'
};

function addContractStrings(langCode, translations) {
  let content = fs.readFileSync('src/i18n.ts', 'utf8');
  // insert into translation object
  const regex = new RegExp(`(${langCode}: {\\s*translation: {)`);
  if(content.match(regex)) {
    const replacement = `$1\n${Object.keys(translations).map(k => `      ${k}: \`${translations[k]}\`,`).join('\n')}`;
    content = content.replace(regex, replacement);
    fs.writeFileSync('src/i18n.ts', content);
  }
}

addContractStrings('en', enContract);

const sqContract = {
  contractSection1Title: '1. Hyrje',
  contractSection1Content: '{{title}}\n\nMidis:\n\nPunëdhënësi: {{companyName}}\nAdresa: {{companyAddress}}, {{companyCity}}\nPërfaqësuar nga: {{repName}} ({{repRole}})\n\nDhe\n\nPunëmarrësi: {{empName}}\nDatëlindja: {{empBirth}}\nAdresa: {{empAddress}}\n\nKjo marrëveshje udhëhiqet nga ligjet e {{country}}.\n\n{{durationText}}',
  contractSection2Title: '2. Përshkrimi i Punës',
  contractSection2Content: 'Ju jeni punësuar si {{position}} duke filluar nga {{startDate}}.\n\nJu pritet të kryeni detyrat tuaja me zell.',
  contractSection3Title: '3. Orari i Punës',
  contractSection3Content: 'Orari juaj normal i punës është {{weeklyHours}} orë në javë.\n\nPushimi: {{breakRule}}.',
  contractSection4Title: '4. Paga',
  contractSection4Content: 'Paga juaj {{salaryFormat}} është {{salary}} në {{salaryType}}.',
  contractSection5Title: '5. Pushimet',
  contractSection5Content: 'Ju keni të drejtë për {{vacationDays}} ditë pushime vjetore të paguara.',
  contractSection6Title: '6. Njoftimi i Përfundimit',
  contractSection6Content: 'Periudha e njoftimit: {{noticePeriod}}.',
  contractSection7Title: '7. Konfidencialiteti',
  contractSection7Content: 'Ju nuk duhet të zbuloni informacione konfidenciale.',
  contractSection8Title: '8. Ligji në Fuqi',
  contractSection8Content: 'Kjo marrëveshje rregullohet nga {{law}}.\n\n{{legalText}}',
  contractSection9Title: '9. Nënshkrimet',
  contractSection9Content: 'Nënshkrimet.',
  durationIntroPerm: 'Kjo është një kontratë e përhershme.',
  durationIntroFixed: 'Kjo është një kontratë me afat të caktuar që përfundon {{endDate}}.',
  durationLegalPerm: 'Kohëzgjatje e pakufizuar.',
  durationLegalFixed: 'Përfundon automatikisht më {{endDate}}.'
};
addContractStrings('sq', sqContract);

const deContract = {
  contractSection1Title: '1. Einleitung',
  contractSection1Content: '{{title}}\n\nZwischen:\n\nArbeitgeber: {{companyName}}\nAdresse: {{companyAddress}}, {{companyCity}}\nVertreten durch: {{repName}} ({{repRole}})\n\nUnd\n\nArbeitnehmer: {{empName}}\nGeburtsdatum: {{empBirth}}\nAdresse: {{empAddress}}\n\nDieser Vertrag unterliegt den Gesetzen von {{country}}.\n\n{{durationText}}',
  contractSection2Title: '2. Aufgabenstellung',
  contractSection2Content: 'Sie werden als {{position}} ab dem {{startDate}} beschäftigt.\n\nSie werden erwartet, Ihre Aufgaben sorgfältig auszuführen.',
  contractSection3Title: '3. Arbeitszeit',
  contractSection3Content: 'Ihre normale Arbeitszeit beträgt {{weeklyHours}} Stunden pro Woche.\n\nPause: {{breakRule}}.',
  contractSection4Title: '4. Vergütung',
  contractSection4Content: 'Ihr {{salaryFormat}} Gehalt beträgt {{salary}} pro {{salaryType}}.',
  contractSection5Title: '5. Urlaub',
  contractSection5Content: 'Sie haben Anspruch auf {{vacationDays}} Tage bezahlten Jahresurlaub.',
  contractSection6Title: '6. Kündigungsfrist',
  contractSection6Content: 'Kündigungsfrist: {{noticePeriod}}.',
  contractSection7Title: '7. Vertraulichkeit',
  contractSection7Content: 'Sie dürfen keine vertraulichen Informationen offenlegen.',
  contractSection8Title: '8. Geltendes Recht',
  contractSection8Content: 'Diese Vereinbarung unterliegt {{law}}.\n\n{{legalText}}',
  contractSection9Title: '9. Unterschriften',
  contractSection9Content: 'Unterschriften.',
  durationIntroPerm: 'Dies ist ein unbefristeter Vertrag.',
  durationIntroFixed: 'Dies ist ein befristeter Vertrag, der am {{endDate}} endet.',
  durationLegalPerm: 'Unbegrenzte Dauer.',
  durationLegalFixed: 'Endet automatisch am {{endDate}}.'
};
addContractStrings('de', deContract);

const itContract = {
  contractSection1Title: '1. Introduzione',
  contractSection1Content: '{{title}}\n\nTra:\n\nDatore di lavoro: {{companyName}}\nIndirizzo: {{companyAddress}}, {{companyCity}}\nRappresentato da: {{repName}} ({{repRole}})\n\nE\n\nDipendente: {{empName}}\nData di nascita: {{empBirth}}\nIndirizzo: {{empAddress}}\n\nQuesto accordo è regolato dalle leggi di {{country}}.\n\n{{durationText}}',
  contractSection2Title: '2. Qualifica e Mansioni',
  contractSection2Content: 'Sei impiegato come {{position}} a partire dal {{startDate}}.\n\nCi si aspetta che tu svolga i tuoi compiti diligentemente.',
  contractSection3Title: '3. Orario di lavoro',
  contractSection3Content: 'Il tuo orario di lavoro normale è di {{weeklyHours}} ore a settimana.\n\nPausa: {{breakRule}}.',
  contractSection4Title: '4. Retribuzione',
  contractSection4Content: 'Il tuo stipendio {{salaryFormat}} è di {{salary}} per {{salaryType}}.',
  contractSection5Title: '5. Ferie',
  contractSection5Content: 'Hai diritto a {{vacationDays}} giorni di ferie annuali retribuite.',
  contractSection6Title: '6. Preavviso',
  contractSection6Content: 'Periodo di preavviso: {{noticePeriod}}.',
  contractSection7Title: '7. Riservatezza',
  contractSection7Content: 'Non si devono divulgare informazioni confidenziali.',
  contractSection8Title: '8. Legge Applicabile',
  contractSection8Content: 'Questo accordo è regolato da {{law}}.\n\n{{legalText}}',
  contractSection9Title: '9. Firme',
  contractSection9Content: 'Firme.',
  durationIntroPerm: 'Questo è un contratto a tempo indeterminato.',
  durationIntroFixed: 'Questo è un contratto a tempo determinato che termina il {{endDate}}.',
  durationLegalPerm: 'Durata illimitata.',
  durationLegalFixed: 'Si conclude automaticamente il {{endDate}}.'
};
addContractStrings('it', itContract);

const ruContract = {
  contractSection1Title: '1. Введение',
  contractSection1Content: '{{title}}\n\nМежду:\n\nРаботодатель: {{companyName}}\nАдрес: {{companyAddress}}, {{companyCity}}\nВ лице: {{repName}} ({{repRole}})\n\nИ\n\nРаботник: {{empName}}\nДата рождения: {{empBirth}}\nАдрес: {{empAddress}}\n\nДоговор регулируется законами {{country}}.\n\n{{durationText}}',
  contractSection2Title: '2. Должность и обязанности',
  contractSection2Content: 'Вы приняты на должность {{position}} с {{startDate}}.\n\nВы обязаны добросовестно выполнять свои обязанности.',
  contractSection3Title: '3. Рабочее время',
  contractSection3Content: 'Ваше рабочее время: {{weeklyHours}} часов в неделю.\n\nПерерыв: {{breakRule}}.',
  contractSection4Title: '4. Оплата труда',
  contractSection4Content: 'Ваша {{salaryFormat}} зарплата составляет {{salary}} в {{salaryType}}.',
  contractSection5Title: '5. Отпуск',
  contractSection5Content: 'Вы имеете право на {{vacationDays}} дней оплачиваемого отпуска.',
  contractSection6Title: '6. Увольнение',
  contractSection6Content: 'Срок уведомления: {{noticePeriod}}.',
  contractSection7Title: '7. Конфиденциальность',
  contractSection7Content: 'Запрещается разглашать конфиденциальную информацию.',
  contractSection8Title: '8. Законодательство',
  contractSection8Content: 'Этот договор регулируется {{law}}.\n\n{{legalText}}',
  contractSection9Title: '9. Подписи',
  contractSection9Content: 'Подписи.',
  durationIntroPerm: 'Это бессрочный контракт.',
  durationIntroFixed: 'Это срочный контракт, заканчивающийся {{endDate}}.',
  durationLegalPerm: 'Неограниченный срок.',
  durationLegalFixed: 'Автоматически прекращается {{endDate}}.'
};
addContractStrings('ru', ruContract);

// Apply English translations as fallback for missing ones (fr, es, nl, pl) for simplicity during injection.
const otherLangs = ['fr', 'es', 'nl', 'pl'];
otherLangs.forEach(lang => addContractStrings(lang, enContract));

