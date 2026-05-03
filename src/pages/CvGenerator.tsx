import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, Plus, Trash2, Upload, Wand2 } from 'lucide-react';
import { cvTranslations } from '../lib/cvTranslations';

const EditField = ({ value, isEditing, onChange, className = '', as: Component = 'span' }: any) => {
  return (
    <Component
      contentEditable={isEditing}
      suppressContentEditableWarning
      onBlur={(e: any) => onChange(e.currentTarget.textContent || '')}
      className={`${className} ${isEditing ? 'bg-gray-100/80 outline-none rounded px-1.5 -mx-1.5 py-0.5 -my-0.5 focus:ring-2 focus:ring-blue-400 transition-colors cursor-text empty:before:content-[attr(placeholder)] empty:before:text-gray-400 min-w-[20px] inline-block' : ''}`}
    >
      {value}
    </Component>
  );
};

interface Experience {
  id: string;
  company: string;
  position: string;
  city: string;
  from: string;
  to: string;
  description: string;
}

interface Education {
  id: string;
  school: string;
  major: string;
  city: string;
  from: string;
  to: string;
  description: string;
}

interface Skill { id: string; name: string; }
interface Language { id: string; name: string; level: string; }
interface Interest { id: string; name: string; }
interface Certificate { id: string; name: string; }

import { logActivity } from '../lib/activityStore';

export const CvGenerator: React.FC = () => {

  const { i18n } = useTranslation();
  const currentLang = i18n.language?.substring(0, 2) || 'en';
  const t = cvTranslations[currentLang] || cvTranslations['en'];

  const [photo, setPhoto] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', summary: '', city: '', email: '', phone: '',
    dob: '', address: '', nationality: '', profession: '',
    drivingLicense: '', linkedin: ''
  });

  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);

  const [showPreview, setShowPreview] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Auto Fill Handler
  const handleAutoFill = () => {
    let profile = {
      firstName: "John", lastName: "Doe",
      summary: "Experienced software engineer with over 5 years of practical experience in full-stack development. Specializing in modern JavaScript ecosystems and cloud-native architectures. Passionate problem solver with a strong focus on clean code.",
      city: "London", email: "john.doe@example.com", phone: "+44 7700 900000",
      dob: "12.08.1995", address: "123 Tech Street, London", nationality: "British",
      drivingLicense: "Category B", linkedin: "linkedin.com/in/johndoe",
      profession: "Senior Software Engineer"
    };
    
    let profileSkills = [
      { id: '1', name: 'React / Next.js / TypeScript' },
      { id: '2', name: 'Node.js / Express' },
      { id: '3', name: 'UI/UX Design (Tailwind CSS)' },
      { id: '4', name: 'Cloud AWS / Firebase' },
      { id: '5', name: 'CI/CD & Git' }
    ];

    let profileLanguages = [
      { id: '1', name: 'English', level: 'Native' },
      { id: '2', name: 'Spanish', level: 'B2' }
    ];

    let profileInterests = [
      { id: '1', name: 'Open Source Projects' },
      { id: '2', name: 'Mountain Biking' },
      { id: '3', name: 'Tech Blogging' }
    ];

    let profileCertificates = [
      { id: '1', name: 'AWS Certified Solutions Architect' },
      { id: '2', name: 'Scrum Master (CSM)' }
    ];

    let profileExperiences = [
      {
        id: '1', company: 'Tech Solutions LLC', position: 'Senior Frontend Developer',
        city: 'London', from: '04.2020', to: 'Present',
        description: '• Lead a team of 5 developers\n• Architected and implemented a scalable React application\n• Reduced load times by 40%'
      },
      {
        id: '2', company: 'WebDev Agency', position: 'Full Stack Web Developer',
        city: 'Manchester', from: '08.2017', to: '03.2020',
        description: '• Developed various client projects using Node.js and Vue\n• Integrated e-Commerce APIs\n• Database conceptualization'
      }
    ];

    let profileEducation = [
      {
        id: '1', school: 'University of London', major: 'M.Sc. Computer Science',
        city: 'London', from: '09.2015', to: '07.2017',
        description: '• Focus: Software Engineering\n• Grade: Distinction\n• Master thesis in cloud-based systems'
      },
      {
        id: '2', school: 'University of Manchester', major: 'B.Sc. Computer Engineering',
        city: 'Manchester', from: '09.2012', to: '07.2015',
        description: '• Focus on software engineering and algorithms\n• Participated in national programming contests'
      }
    ];

    if (currentLang === 'sq') {
      profile.firstName = "Mërgim"; profile.lastName = "Gashi";
      profile.summary = "Inxhinier softuerik me përvojë mbi 5 vjeçare në zhvillim full-stack. I specializuar në ekosisteme moderne të JavaScript dhe arkitektura cloud-native. Zgjidhës i pasionuar i problemeve me fokus të veçantë në kod të pastër.";
      profile.city = "Prishtinë"; profile.address = "Rr. Agim Ramadani, 10000 Prishtinë"; profile.nationality = "Kosovar";
      profile.drivingLicense = "Kategoria B"; profile.profession = "Inxhinier i Lartë Softuerik";
      profileLanguages = [
        { id: '1', name: 'Shqip', level: 'Gjuha Amtare' },
        { id: '2', name: 'Anglisht', level: 'C1' },
      ];
      profileInterests = [{ id: '1', name: 'Projekte Open Source' }, { id: '2', name: 'Alpinizëm' }, { id: '3', name: 'Blogje Teknologjike' }];
      profileExperiences[0].city = "Prishtinë"; profileExperiences[0].from = "04.2020"; profileExperiences[0].to = "Aktual";
      profileExperiences[0].description = "• Udhëheqës i një ekipi prej 5 zhvilluesish\n• Arkitekturë dhe implementim i aplikacioneve të shkallëzueshme në React\n• Reduktim i kohës së ngarkimit për 40%";
      profileExperiences[1].city = "Tiranë"; profileExperiences[1].from = "08.2017"; profileExperiences[1].to = "03.2020";
      profileExperiences[1].description = "• Zhvillimi i projekteve të ndryshme për klientë me Node.js dhe Vue\n• Integrimi i API-ve për e-Commerce\n• Konceptimi i databazave";
      profileEducation[0].school = "Universiteti i Prishtinës"; profileEducation[0].major = "M.Sc. Shkenca Kompjuterike"; profileEducation[0].city = "Prishtinë";
      profileEducation[0].from = "10.2015"; profileEducation[0].to = "07.2017";
      profileEducation[0].description = "• Fokusi: Inxhinieri Softuerike\n• Nota mesatare: 9.5/10\n• Tema e masterit në sisteme të bazuara në cloud";
      profileEducation[1].school = "Universiteti i Prishtinës"; profileEducation[1].major = "B.Sc. Inxhinieri Kompjuterike"; profileEducation[1].city = "Prishtinë";
      profileEducation[1].from = "10.2012"; profileEducation[1].to = "09.2015";
      profileEducation[1].description = "• Fokus në inxhinieri softuerike dhe algoritmikë\n• Pjesëmarrës në garat nacionale të programimit";
    } else if (currentLang === 'de') {
      profile.firstName = "Max"; profile.lastName = "Mustermann";
      profile.summary = "Erfahrener Softwareentwickler mit über 5 Jahren Praxis in der Full-Stack-Entwicklung. Spezialisiert auf moderne JavaScript-Ökosysteme und cloud-native Architekturen. Leidenschaftlicher Problemlöser mit starkem Fokus auf sauberen Code.";
      profile.city = "Berlin"; profile.address = "Alexanderplatz 1, 10178 Berlin"; profile.nationality = "Deutsch";
      profile.drivingLicense = "Klasse B"; profile.profession = "Senior Software Engineer";
      profileLanguages = [
        { id: '1', name: 'Deutsch', level: 'Muttersprache' },
        { id: '2', name: 'Englisch', level: 'C1' },
      ];
      profileInterests = [{ id: '1', name: 'Open Source Projekte' }, { id: '2', name: 'Bergsteigen' }, { id: '3', name: 'Technologie-Blogs' }];
      profileExperiences[0].city = "Berlin"; profileExperiences[0].from = "04.2020"; profileExperiences[0].to = "Aktuell";
      profileExperiences[0].description = "• Leitung eines Teams von 5 Entwicklern\n• Architektur und Implementierung einer skalierbaren React-Anwendung\n• Reduzierung der Ladezeiten um 40%";
      profileExperiences[1].city = "Hamburg"; profileExperiences[1].from = "08.2017"; profileExperiences[1].to = "03.2020";
      profileExperiences[1].description = "• Entwicklung diverser Kundenprojekte mit Node.js und Vue\n• Integration von e-Commerce APIs\n• Konzeptionierung von Datenbanken";
      profileEducation[0].school = "Technische Universität Berlin"; profileEducation[0].major = "M.Sc. Informatik"; profileEducation[0].city = "Berlin";
      profileEducation[0].from = "10.2015"; profileEducation[0].to = "07.2017";
      profileEducation[0].description = "• Schwerpunkt: Software Engineering\n• Abschlussnote: 1.2\n• Masterarbeit in cloud-basierten Systemen";
      profileEducation[1].school = "Universität Hamburg"; profileEducation[1].major = "B.Sc. Informatik"; profileEducation[1].city = "Hamburg";
      profileEducation[1].from = "10.2012"; profileEducation[1].to = "09.2015";
      profileEducation[1].description = "• Fokus auf Softwaretechnik und Algorithmik\n• Teilnahme an nationalen Programmierwettbewerben";
    } else if (currentLang === 'it') {
      profile.firstName = "Mario"; profile.lastName = "Rossi";
      profile.summary = "Sviluppatore software esperto con oltre 5 anni di esperienza nello sviluppo full-stack. Specializzato in moderni ecosistemi JavaScript e architetture cloud-native. Appassionato risolutore di problemi con una forte attenzione al codice pulito.";
      profile.city = "Milano"; profile.address = "Via Roma 1, 20100 Milano"; profile.nationality = "Italiana";
      profile.drivingLicense = "Patente B"; profile.profession = "Sviluppatore Software Senior";
      profileLanguages = [
        { id: '1', name: 'Italiano', level: 'Madrelingua' },
        { id: '2', name: 'Inglese', level: 'C1' },
      ];
      profileInterests = [{ id: '1', name: 'Progetti Open Source' }, { id: '2', name: 'Alpinismo' }, { id: '3', name: 'Blog Tecnologici' }];
      profileExperiences[0].city = "Milano"; profileExperiences[0].from = "04.2020"; profileExperiences[0].to = "Attuale";
      profileExperiences[0].description = "• Guida di un team di 5 sviluppatori\n• Architettura e implementazione di un'applicazione React scalabile\n• Riduzione dei tempi di caricamento del 40%";
      profileExperiences[1].city = "Torino"; profileExperiences[1].from = "08.2017"; profileExperiences[1].to = "03.2020";
      profileExperiences[1].description = "• Sviluppo di vari progetti per clienti tramite Node.js e Vue\n• Integrazione di API e-Commerce\n• Progettazione di database";
      profileEducation[0].school = "Politecnico di Milano"; profileEducation[0].major = "Laurea Magistrale in Ingegneria Informatica"; profileEducation[0].city = "Milano";
      profileEducation[0].from = "10.2015"; profileEducation[0].to = "07.2017";
      profileEducation[0].description = "• Specializzazione: Ingegneria del Software\n• Voto: 110/110 e lode\n• Tesi magistrale su sistemi cloud-based";
      profileEducation[1].school = "Politecnico di Torino"; profileEducation[1].major = "Laurea Triennale in Ingegneria Informatica"; profileEducation[1].city = "Torino";
      profileEducation[1].from = "10.2012"; profileEducation[1].to = "09.2015";
      profileEducation[1].description = "• Focus su ingegneria del software e algoritmi\n• Partecipazione a concorsi di programmazione nazionali";
    } else if (currentLang === 'fr') {
      profile.firstName = "Jean"; profile.lastName = "Dupont";
      profile.summary = "Développeur logiciel expérimenté avec plus de 5 ans de pratique dans le développement full-stack. Spécialisé dans les écosystèmes JavaScript modernes et les architectures cloud-natives. Passionné par la résolution de problèmes et la création de code propre.";
      profile.city = "Paris"; profile.address = "1 Rue de la Paix, 75000 Paris"; profile.nationality = "Française";
      profile.drivingLicense = "Permis B"; profile.profession = "Ingénieur Logiciel Senior";
      profileLanguages = [
        { id: '1', name: 'Français', level: 'Langue maternelle' },
        { id: '2', name: 'Anglais', level: 'C1' },
      ];
      profileInterests = [{ id: '1', name: 'Projets Open Source' }, { id: '2', name: 'Alpinisme' }, { id: '3', name: 'Blogs Technologiques' }];
      profileExperiences[0].city = "Paris"; profileExperiences[0].from = "04.2020"; profileExperiences[0].to = "Présent";
      profileExperiences[0].description = "• Direction d'une équipe de 5 développeurs\n• Architecture et implémentation d'une application React évolutive\n• Réduction des temps de chargement de 40%";
      profileExperiences[1].city = "Lyon"; profileExperiences[1].from = "08.2017"; profileExperiences[1].to = "03.2020";
      profileExperiences[1].description = "• Développement de divers projets clients avec Node.js et Vue\n• Intégration d'API e-Commerce\n• Conception de bases de données";
      profileEducation[0].school = "Sorbonne Université"; profileEducation[0].major = "Master en Informatique"; profileEducation[0].city = "Paris";
      profileEducation[0].from = "09.2015"; profileEducation[0].to = "07.2017";
      profileEducation[0].description = "• Spécialisation : Génie logiciel\n• Mention Très Bien\n• Mémoire de master dans les systèmes cloud";
      profileEducation[1].school = "Université de Lyon"; profileEducation[1].major = "Licence en Informatique"; profileEducation[1].city = "Lyon";
      profileEducation[1].from = "09.2012"; profileEducation[1].to = "07.2015";
      profileEducation[1].description = "• Accent sur le génie logiciel et les algorithmes\n• Participation à des concours nationaux de programmation";
    } else if (currentLang === 'es') {
      profile.firstName = "Carlos"; profile.lastName = "García";
      profile.summary = "Ingeniero de software con más de 5 años de experiencia en desarrollo full-stack. Especializado en ecosistemas JavaScript modernos y arquitecturas nativas de la nube. Apasionado por resolver problemas con un fuerte enfoque en el código limpio.";
      profile.city = "Madrid"; profile.address = "Calle de Alcalá 1, 28014 Madrid"; profile.nationality = "Española";
      profile.drivingLicense = "Permiso B"; profile.profession = "Ingeniero de Software Senior";
      profileLanguages = [
        { id: '1', name: 'Español', level: 'Nativo' },
        { id: '2', name: 'Inglés', level: 'C1' },
      ];
      profileInterests = [{ id: '1', name: 'Proyectos Open Source' }, { id: '2', name: 'Alpinismo' }, { id: '3', name: 'Blogs de Tecnología' }];
      profileExperiences[0].city = "Madrid"; profileExperiences[0].from = "04.2020"; profileExperiences[0].to = "Actual";
      profileExperiences[0].description = "• Liderazgo de un equipo de 5 desarrolladores\n• Arquitectura e implementación de una aplicación React escalable\n• Reducción de los tiempos de carga en un 40%";
      profileExperiences[1].city = "Barcelona"; profileExperiences[1].from = "08.2017"; profileExperiences[1].to = "03.2020";
      profileExperiences[1].description = "• Desarrollo de diversos proyectos de clientes con Node.js y Vue\n• Integración de APIs de e-Commerce\n• Diseño de bases de datos";
      profileEducation[0].school = "Universidad Politécnica de Madrid"; profileEducation[0].major = "Máster en Ingeniería Informática"; profileEducation[0].city = "Madrid";
      profileEducation[0].from = "09.2015"; profileEducation[0].to = "07.2017";
      profileEducation[0].description = "• Especialización: Ingeniería de Software\n• Nota Media: Sobresaliente\n• Trabajo final de máster en sistemas basados en la nube";
      profileEducation[1].school = "Universidad de Barcelona"; profileEducation[1].major = "Grado en Ingeniería Informática"; profileEducation[1].city = "Barcelona";
      profileEducation[1].from = "09.2012"; profileEducation[1].to = "07.2015";
      profileEducation[1].description = "• Enfoque en ingeniería de software y algoritmos\n• Participación en concursos de programación nacionales";
    } else if (currentLang === 'nl') {
      profile.firstName = "Jan"; profile.lastName = "Jansen";
      profile.summary = "Ervaren software engineer met meer dan 5 jaar praktijkervaring in full-stack ontwikkeling. Gespecialiseerd in moderne JavaScript-ecosystemen en cloud-native architecturen. Gepassioneerde probleemoplosser met een sterke focus op schone code.";
      profile.city = "Amsterdam"; profile.address = "Kalverstraat 1, 1012 NX Amsterdam"; profile.nationality = "Nederlandse";
      profile.drivingLicense = "Rijbewijs B"; profile.profession = "Senior Software Engineer";
      profileLanguages = [
        { id: '1', name: 'Nederlands', level: 'Moedertaal' },
        { id: '2', name: 'Engels', level: 'C1' },
      ];
      profileInterests = [{ id: '1', name: 'Open Source Projecten' }, { id: '2', name: 'Bergbeklimmen' }, { id: '3', name: 'Technologie Blogs' }];
      profileExperiences[0].city = "Amsterdam"; profileExperiences[0].from = "04.2020"; profileExperiences[0].to = "Heden";
      profileExperiences[0].description = "• Leiden van een team van 5 ontwikkelaars\n• Architectuur en implementatie van een schaalbare React-applicatie\n• Vermindering van de laadtijden met 40%";
      profileExperiences[1].city = "Rotterdam"; profileExperiences[1].from = "08.2017"; profileExperiences[1].to = "03.2020";
      profileExperiences[1].description = "• Ontwikkeling van diverse klantprojecten met Node.js en Vue\n• Integratie van e-commerce API's\n• Database-conceptualisatie";
      profileEducation[0].school = "Universiteit van Amsterdam"; profileEducation[0].major = "M.Sc. Informatica"; profileEducation[0].city = "Amsterdam";
      profileEducation[0].from = "09.2015"; profileEducation[0].to = "07.2017";
      profileEducation[0].description = "• Focus: Software Engineering\n• Cijfer: Cum Laude\n• Masterscriptie in cloud-gebaseerde systemen";
      profileEducation[1].school = "Erasmus Universiteit Rotterdam"; profileEducation[1].major = "B.Sc. Informatiesystemen"; profileEducation[1].city = "Rotterdam";
      profileEducation[1].from = "09.2012"; profileEducation[1].to = "07.2015";
      profileEducation[1].description = "• Focus op software engineering en algoritmen\n• Deelgenomen aan nationale programmeerwedstrijden";
    } else if (currentLang === 'pl') {
      profile.firstName = "Jan"; profile.lastName = "Kowalski";
      profile.summary = "Doświadczony inżynier oprogramowania z ponad 5-letnim stażem w rozwoju full-stack. Specjalizujący się w nowoczesnych ekosystemach JavaScript i architekturach cloud-native. Pasjonat rozwiązywania problemów ze szczególnym naciskiem na czysty kod.";
      profile.city = "Warszawa"; profile.address = "ul. Marszałkowska 1, 00-001 Warszawa"; profile.nationality = "Polska";
      profile.drivingLicense = "Kategoria B"; profile.profession = "Starszy Inżynier Oprogramowania";
      profileLanguages = [
        { id: '1', name: 'Polski', level: 'Ojczysty' },
        { id: '2', name: 'Angielski', level: 'C1' },
      ];
      profileInterests = [{ id: '1', name: 'Projekty Open Source' }, { id: '2', name: 'Wspinaczka górska' }, { id: '3', name: 'Blogi technologiczne' }];
      profileExperiences[0].city = "Warszawa"; profileExperiences[0].from = "04.2020"; profileExperiences[0].to = "Obecnie";
      profileExperiences[0].description = "• Kierowanie zespołem 5 programistów\n• Architektura i wdrożenie skalowalnej aplikacji React\n• Zmniejszenie czasu ładowania o 40%";
      profileExperiences[1].city = "Kraków"; profileExperiences[1].from = "08.2017"; profileExperiences[1].to = "03.2020";
      profileExperiences[1].description = "• Rozwój różnych projektów dla klientów za pomocą Node.js i Vue\n• Integracja API e-Commerce\n• Konceptualizacja baz danych";
      profileEducation[0].school = "Uniwersytet Warszawski"; profileEducation[0].major = "M.Sc. Informatyka"; profileEducation[0].city = "Warszawa";
      profileEducation[0].from = "10.2015"; profileEducation[0].to = "07.2017";
      profileEducation[0].description = "• Specjalizacja: Inżynieria oprogramowania\n• Ocena końcowa: Bardzo Dobry\n• Praca magisterska z zakresu systemów chmurowych";
      profileEducation[1].school = "Politechnika Krakowska"; profileEducation[1].major = "B.Sc. Informatyka"; profileEducation[1].city = "Kraków";
      profileEducation[1].from = "10.2012"; profileEducation[1].to = "09.2015";
      profileEducation[1].description = "• Nacisk na inżynierię oprogramowania i algorytmy\n• Udział w krajowych konkursach programistycznych";
    } else if (currentLang === 'ru') {
      profile.firstName = "Иван"; profile.lastName = "Иванов";
      profile.summary = "Опытный инженер-программист с более чем 5-летним опытом полностековой разработки. Специализируется на современных экосистемах JavaScript и облачных архитектурах. Страстно решает проблемы и уделяет особое внимание чистоте кода.";
      profile.city = "Москва"; profile.address = "ул. Тверская 1, 125009 Москва"; profile.nationality = "Русская";
      profile.drivingLicense = "Категория B"; profile.profession = "Старший инженер-программист";
      profileLanguages = [
        { id: '1', name: 'Русский', level: 'Родной' },
        { id: '2', name: 'Английский', level: 'C1' },
      ];
      profileInterests = [{ id: '1', name: 'Проекты Open Source' }, { id: '2', name: 'Альпинизм' }, { id: '3', name: 'Технологические блоги' }];
      profileExperiences[0].city = "Москва"; profileExperiences[0].from = "04.2020"; profileExperiences[0].to = "Настоящее время";
      profileExperiences[0].description = "• Руководство командой из 5 разработчиков\n• Архитектура и реализация масштабируемого приложения на React\n• Сокращение времени загрузки на 40%";
      profileExperiences[1].city = "Санкт-Петербург"; profileExperiences[1].from = "08.2017"; profileExperiences[1].to = "03.2020";
      profileExperiences[1].description = "• Разработка различных клиентских проектов с использованием Node.js и Vue\n• Интеграция API для электронной коммерции\n• Проектирование баз данных";
      profileEducation[0].school = "Московский государственный университет"; profileEducation[0].major = "Магистр компьютерных наук"; profileEducation[0].city = "Москва";
      profileEducation[0].from = "09.2015"; profileEducation[0].to = "07.2017";
      profileEducation[0].description = "• Специализация: Программная инженерия\n• Оценка: Отлично\n• Магистерская диссертация по облачным системам";
      profileEducation[1].school = "Санкт-Петербургский государственный университет"; profileEducation[1].major = "Бакалавр информатики"; profileEducation[1].city = "Санкт-Петербург";
      profileEducation[1].from = "09.2012"; profileEducation[1].to = "07.2015";
      profileEducation[1].description = "• Фокус на программной инженерии и алгоритмах\n• Участие в национальных соревнованиях по программированию";
    }

    setFormData({
      firstName: profile.firstName,
      lastName: profile.lastName,
      summary: profile.summary,
      city: profile.city,
      email: profile.email,
      phone: profile.phone,
      dob: profile.dob,
      address: profile.address,
      nationality: profile.nationality,
      drivingLicense: profile.drivingLicense,
      linkedin: profile.linkedin,
      profession: profile.profession
    });

    setSkills(profileSkills);
    setLanguages(profileLanguages);
    setInterests(profileInterests);
    setCertificates(profileCertificates);
    setExperiences(profileExperiences);
    setEducation(profileEducation);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => setPhoto(event.target?.result as string);
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const updateItem = (list: any[], setList: any, id: string, field: string, value: string) => {
    setList(list.map((item: any) => item.id === id ? { ...item, [field]: value } : item));
  };

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in duration-300">
      <div className="mb-8 print:hidden flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">{t.title}</h1>
          <p className="text-gray-500 mt-2">{t.subtitle}</p>
        </div>
        {!showPreview && (
          <div className="md:mt-4">
            <button 
              onClick={handleAutoFill} 
              className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-xl border border-indigo-200 transition-colors w-full sm:w-auto mt-4 md:mt-0"
            >
              <Wand2 className="w-5 h-5" />
              <span>{t.autoFill}</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 print:block print:grid-cols-1">
        
        {/* Form Section */}
        <div className={`print:hidden ${showPreview ? 'hidden' : 'lg:col-span-2'}`}>
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 space-y-8">
            
            {/* Personal Info */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 border-b pb-2 mb-4">{t.personalData}</h3>
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">{t.photo}</label>
                <div className="flex items-center gap-4">
                  {photo && <img src={photo} alt="Preview" className="w-20 h-20 rounded-full object-cover border border-gray-200 shadow-sm" />}
                  <label className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl cursor-pointer transition-colors text-sm font-medium">
                    <Upload className="w-4 h-4" /> {t.photo}
                    <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t.firstName} *</label>
                  <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t.lastName} *</label>
                  <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t.profession} *</label>
                  <input type="text" name="profession" value={formData.profession} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t.summary}</label>
                  <textarea name="summary" value={formData.summary} onChange={handleChange} rows={3} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none resize-y" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t.email} *</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t.phone} *</label>
                  <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t.dob}</label>
                  <input type="date" name="dob" value={formData.dob} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t.address}</label>
                  <input type="text" name="address" value={formData.address} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t.nationality}</label>
                  <input type="text" name="nationality" value={formData.nationality} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t.drivingLicense}</label>
                  <input type="text" name="drivingLicense" value={formData.drivingLicense} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t.linkedin}</label>
                  <input type="text" name="linkedin" value={formData.linkedin} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none" placeholder="linkedin.com/in/..." />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">{t.city}</label>
                  <input type="text" name="city" value={formData.city} onChange={handleChange} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 outline-none" />
                </div>
              </div>
            </div>

            {/* Experience */}
            <div>
              <div className="flex justify-between items-center border-b pb-2 mb-4">
                <h3 className="text-lg font-bold text-gray-900">{t.experience}</h3>
                <button onClick={() => setExperiences([...experiences, { id: Date.now().toString(), company: '', position: '', city: '', from: '', to: '', description: '' }])} className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700">
                  <Plus className="w-4 h-4" /> {t.addEx}
                </button>
              </div>
              <div className="space-y-6">
                {experiences.map(ex => (
                  <div key={ex.id} className="p-5 bg-gray-50 border border-gray-200 rounded-xl relative">
                    <button onClick={() => setExperiences(experiences.filter(e => e.id !== ex.id))} className="absolute top-4 right-4 text-gray-400 hover:text-red-500">
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">{t.company}</label>
                        <input type="text" value={ex.company} onChange={e => updateItem(experiences, setExperiences, ex.id, 'company', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg p-2.5 outline-none" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">{t.profession}</label>
                        <input type="text" value={ex.position} onChange={e => updateItem(experiences, setExperiences, ex.id, 'position', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg p-2.5 outline-none" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">{t.city}</label>
                        <input type="text" value={ex.city} onChange={e => updateItem(experiences, setExperiences, ex.id, 'city', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg p-2.5 outline-none" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">{t.from}</label>
                          <input type="text" value={ex.from} onChange={e => updateItem(experiences, setExperiences, ex.id, 'from', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg p-2.5 outline-none" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">{t.to}</label>
                          <input type="text" value={ex.to} onChange={e => updateItem(experiences, setExperiences, ex.id, 'to', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg p-2.5 outline-none" />
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-gray-600 mb-1">{t.description}</label>
                        <textarea rows={2} value={ex.description} onChange={e => updateItem(experiences, setExperiences, ex.id, 'description', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg p-2.5 outline-none resize-y" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Education */}
            <div>
              <div className="flex justify-between items-center border-b pb-2 mb-4">
                <h3 className="text-lg font-bold text-gray-900">{t.education}</h3>
                <button onClick={() => setEducation([...education, { id: Date.now().toString(), school: '', major: '', city: '', from: '', to: '', description: '' }])} className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700">
                  <Plus className="w-4 h-4" /> {t.addEd}
                </button>
              </div>
              <div className="space-y-6">
                {education.map(ed => (
                  <div key={ed.id} className="p-5 bg-gray-50 border border-gray-200 rounded-xl relative">
                    <button onClick={() => setEducation(education.filter(e => e.id !== ed.id))} className="absolute top-4 right-4 text-gray-400 hover:text-red-500">
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">{t.school}</label>
                        <input type="text" value={ed.school} onChange={e => updateItem(education, setEducation, ed.id, 'school', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg p-2.5 outline-none" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">{t.major}</label>
                        <input type="text" value={ed.major} onChange={e => updateItem(education, setEducation, ed.id, 'major', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg p-2.5 outline-none" />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 mb-1">{t.city}</label>
                        <input type="text" value={ed.city} onChange={e => updateItem(education, setEducation, ed.id, 'city', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg p-2.5 outline-none" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">{t.from}</label>
                          <input type="text" value={ed.from} onChange={e => updateItem(education, setEducation, ed.id, 'from', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg p-2.5 outline-none" />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1">{t.to}</label>
                          <input type="text" value={ed.to} onChange={e => updateItem(education, setEducation, ed.id, 'to', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg p-2.5 outline-none" />
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-gray-600 mb-1">{t.description}</label>
                        <textarea rows={2} value={ed.description} onChange={e => updateItem(education, setEducation, ed.id, 'description', e.target.value)} className="w-full bg-white border border-gray-200 rounded-lg p-2.5 outline-none resize-y" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Arrays (Skills, Languages, Interests, Certificates) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Skills */}
              <div>
                <div className="flex justify-between items-center border-b pb-2 mb-3">
                  <h3 className="text-lg font-bold text-gray-900">{t.skills}</h3>
                  <button onClick={() => setSkills([...skills, { id: Date.now().toString(), name: '' }])} className="text-sm font-semibold text-blue-600 flex items-center gap-1"><Plus className="w-4 h-4"/> {t.addSkill}</button>
                </div>
                <div className="space-y-3">
                  {skills.map(skill => (
                    <div key={skill.id} className="flex gap-2">
                      <input type="text" value={skill.name} onChange={e => updateItem(skills, setSkills, skill.id, 'name', e.target.value)} className="flex-1 bg-gray-50 border border-gray-200 rounded-lg p-2.5 outline-none" placeholder="e.g. React.js" />
                      <button onClick={() => setSkills(skills.filter(s => s.id !== skill.id))} className="text-gray-400 hover:text-red-500 px-2"><Trash2 className="w-5 h-5"/></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Languages */}
              <div>
                <div className="flex justify-between items-center border-b pb-2 mb-3">
                  <h3 className="text-lg font-bold text-gray-900">{t.languages}</h3>
                  <button onClick={() => setLanguages([...languages, { id: Date.now().toString(), name: '', level: 'B2' }])} className="text-sm font-semibold text-blue-600 flex items-center gap-1"><Plus className="w-4 h-4"/> {t.addLanguage}</button>
                </div>
                <div className="space-y-3">
                  {languages.map(lang => (
                    <div key={lang.id} className="flex gap-2">
                      <input type="text" value={lang.name} onChange={e => updateItem(languages, setLanguages, lang.id, 'name', e.target.value)} className="flex-1 bg-gray-50 border border-gray-200 rounded-lg p-2.5 outline-none" placeholder="English" />
                      <select value={lang.level} onChange={e => updateItem(languages, setLanguages, lang.id, 'level', e.target.value)} className="w-24 bg-gray-50 border border-gray-200 rounded-lg p-2.5 outline-none">
                        <option value="A1">A1</option><option value="A2">A2</option><option value="B1">B1</option>
                        <option value="B2">B2</option><option value="C1">C1</option><option value="C2">C2</option>
                        <option value="Muttersprache">Native</option>
                      </select>
                      <button onClick={() => setLanguages(languages.filter(l => l.id !== lang.id))} className="text-gray-400 hover:text-red-500 px-2"><Trash2 className="w-5 h-5"/></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interests */}
              <div>
                <div className="flex justify-between items-center border-b pb-2 mb-3">
                  <h3 className="text-lg font-bold text-gray-900">{t.interests}</h3>
                  <button onClick={() => setInterests([...interests, { id: Date.now().toString(), name: '' }])} className="text-sm font-semibold text-blue-600 flex items-center gap-1"><Plus className="w-4 h-4"/> {t.addInterest}</button>
                </div>
                <div className="space-y-3">
                  {interests.map(int => (
                    <div key={int.id} className="flex gap-2">
                      <input type="text" value={int.name} onChange={e => updateItem(interests, setInterests, int.id, 'name', e.target.value)} className="flex-1 bg-gray-50 border border-gray-200 rounded-lg p-2.5 outline-none" />
                      <button onClick={() => setInterests(interests.filter(i => i.id !== int.id))} className="text-gray-400 hover:text-red-500 px-2"><Trash2 className="w-5 h-5"/></button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Certificates */}
              <div>
                <div className="flex justify-between items-center border-b pb-2 mb-3">
                  <h3 className="text-lg font-bold text-gray-900">{t.certificates}</h3>
                  <button onClick={() => setCertificates([...certificates, { id: Date.now().toString(), name: '' }])} className="text-sm font-semibold text-blue-600 flex items-center gap-1"><Plus className="w-4 h-4"/> {t.addCertificate}</button>
                </div>
                <div className="space-y-3">
                  {certificates.map(cert => (
                    <div key={cert.id} className="flex gap-2">
                      <input type="text" value={cert.name} onChange={e => updateItem(certificates, setCertificates, cert.id, 'name', e.target.value)} className="flex-1 bg-gray-50 border border-gray-200 rounded-lg p-2.5 outline-none" />
                      <button onClick={() => setCertificates(certificates.filter(c => c.id !== cert.id))} className="text-gray-400 hover:text-red-500 px-2"><Trash2 className="w-5 h-5"/></button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <button onClick={(e) => { e.preventDefault(); setShowPreview(true); }} className="flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-sm outline-none">
                {t.generate}
              </button>
            </div>
            
          </div>
        </div>

        {/* CV Preview Section */}
        {showPreview && (
          <div className="flex flex-col gap-4 print:w-full print:block lg:col-span-2">
            <div className="flex justify-between items-center print:hidden">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-gray-900">{isEditing ? t.edit : t.preview}</h2>
                <button onClick={() => setShowPreview(false)} className="text-sm font-semibold text-gray-500 hover:text-gray-700 underline">{'< Back to form'}</button>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setIsEditing(!isEditing)} className={`px-5 py-2.5 rounded-xl font-semibold transition-colors shadow-sm outline-none ${isEditing ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                  {isEditing ? t.saveChanges : t.edit}
                </button>
                <button onClick={async () => {
                  try {
                    await logActivity('cv', 'Krijoi fjalëkryqin / CV');
                  } catch(e){}
                  window.print();
                }} className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white rounded-xl font-semibold hover:bg-black transition-colors shadow-sm outline-none">
                  <Download className="w-4 h-4" /> {t.download}
                </button>
              </div>
            </div>

            {/* A4 Format Container */}
            <div className="bg-white shadow-xl w-full max-w-[794px] mx-auto min-h-[1122px] flex flex-wrap sm:flex-nowrap overflow-hidden print:shadow-none print:m-0 print:w-full print:max-w-none print:h-[1122px] print:overflow-hidden print:text-black print:flex-nowrap">
              
              {/* Left Sidebar (~32%) */}
              <div className="w-full sm:w-[32%] bg-[#1b263b] text-white p-8 flex flex-col gap-8 print:w-[32%] print:bg-[#1b263b] print:text-white" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
                {photo && (
                  <div className="flex justify-center -mt-2">
                    <img src={photo} alt={`${formData.firstName} ${formData.lastName}`} className="w-40 h-40 rounded-full object-cover border-4 border-slate-600 shadow-lg print:border-slate-600" />
                  </div>
                )}
                
                {/* Personal Info */}
                {(formData.phone || formData.email || formData.address || formData.dob || formData.nationality || formData.drivingLicense || formData.linkedin) && (
                  <div>
                    <h2 className="text-[13px] font-bold uppercase tracking-widest border-b-[2px] border-slate-600 pb-2 mb-4 text-slate-300">{t.personalData}</h2>
                    <div className="flex flex-col gap-4 text-[13px] text-slate-300 leading-tight">
                      {formData.phone && <div><p className="font-semibold text-white uppercase text-[10px] tracking-wider mb-0.5">{t.phone}</p><EditField value={formData.phone} isEditing={isEditing} onChange={(v: string) => setFormData({...formData, phone: v})} /></div>}
                      {formData.email && <div><p className="font-semibold text-white uppercase text-[10px] tracking-wider mb-0.5">E-Mail</p><EditField value={formData.email} isEditing={isEditing} onChange={(v: string) => setFormData({...formData, email: v})} className="break-all" /></div>}
                      {formData.address && <div><p className="font-semibold text-white uppercase text-[10px] tracking-wider mb-0.5">{t.address}</p><EditField value={formData.address} isEditing={isEditing} onChange={(v: string) => setFormData({...formData, address: v})} /></div>}
                      {formData.dob && <div><p className="font-semibold text-white uppercase text-[10px] tracking-wider mb-0.5">{t.dob}</p><EditField value={formData.dob} isEditing={isEditing} onChange={(v: string) => setFormData({...formData, dob: v})} /></div>}
                      {formData.nationality && <div><p className="font-semibold text-white uppercase text-[10px] tracking-wider mb-0.5">{t.nationality}</p><EditField value={formData.nationality} isEditing={isEditing} onChange={(v: string) => setFormData({...formData, nationality: v})} /></div>}
                      {formData.drivingLicense && <div><p className="font-semibold text-white uppercase text-[10px] tracking-wider mb-0.5">{t.drivingLicense}</p><EditField value={formData.drivingLicense} isEditing={isEditing} onChange={(v: string) => setFormData({...formData, drivingLicense: v})} /></div>}
                      {formData.linkedin && <div><p className="font-semibold text-white uppercase text-[10px] tracking-wider mb-0.5">{t.linkedin}</p><EditField value={formData.linkedin} isEditing={isEditing} onChange={(v: string) => setFormData({...formData, linkedin: v})} className="break-all"/></div>}
                    </div>
                  </div>
                )}

                {/* Skills */}
                {skills.length > 0 && (
                  <div>
                    <h2 className="text-[13px] font-bold uppercase tracking-widest border-b-[2px] border-slate-600 pb-2 mb-4 text-slate-300">{t.skillsList}</h2>
                    <ul className="text-[13px] text-slate-300 space-y-2 flex flex-col">
                      {skills.map(sk => (
                        <li key={sk.id} className="flex gap-2">
                          <span className="text-white mt-0.5">•</span>
                          <EditField value={sk.name} isEditing={isEditing} onChange={(v: string) => updateItem(skills, setSkills, sk.id, 'name', v)} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Languages */}
                {languages.length > 0 && (
                  <div>
                    <h2 className="text-[13px] font-bold uppercase tracking-widest border-b-[2px] border-slate-600 pb-2 mb-4 text-slate-300">{t.languages}</h2>
                    <ul className="text-[13px] text-slate-300 space-y-2.5">
                      {languages.map(lang => (
                        <li key={lang.id} className="flex justify-between items-baseline gap-2">
                          <span className="flex gap-2 items-baseline"><span className="text-white">•</span> <EditField value={lang.name} isEditing={isEditing} onChange={(v: string) => updateItem(languages, setLanguages, lang.id, 'name', v)} /></span>
                          <span className="opacity-70 text-xs italic"><EditField value={lang.level} isEditing={isEditing} onChange={(v: string) => updateItem(languages, setLanguages, lang.id, 'level', v)} /></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Interests */}
                {interests.length > 0 && (
                  <div>
                    <h2 className="text-[13px] font-bold uppercase tracking-widest border-b-[2px] border-slate-600 pb-2 mb-4 text-slate-300">{t.interests}</h2>
                    <ul className="text-[13px] text-slate-300 flex flex-col gap-1.5">
                      {interests.map(int => (
                        <li key={int.id} className="flex gap-2">
                          <span className="text-white mt-0.5">•</span>
                          <EditField value={int.name} isEditing={isEditing} onChange={(v: string) => updateItem(interests, setInterests, int.id, 'name', v)} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Right Content (~68%) */}
              <div className="w-full sm:w-[68%] bg-white text-slate-900 p-10 flex flex-col gap-8 print:w-[68%] print:bg-white text-sm">
                
                {/* Header / Name */}
                <div className="mb-2">
                  <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-none mb-3 uppercase print:text-5xl">
                    <EditField as="span" value={formData.firstName} isEditing={isEditing} onChange={(v: string) => setFormData({...formData, firstName: v})} />{' '}
                    <EditField as="span" value={formData.lastName} isEditing={isEditing} onChange={(v: string) => setFormData({...formData, lastName: v})} />
                  </h1>
                  <EditField as="p" value={formData.profession} isEditing={isEditing} onChange={(v: string) => setFormData({...formData, profession: v})} className="text-lg text-slate-600 font-bold uppercase tracking-widest print:text-slate-600" />
                </div>
                
                {/* Summary */}
                {formData.summary && (
                  <div>
                    <EditField as="p" value={formData.summary} isEditing={isEditing} onChange={(v: string) => setFormData({...formData, summary: v})} className="text-[13px] text-slate-700 leading-relaxed block text-justify" />
                  </div>
                )}

                {/* Experience */}
                {experiences.length > 0 && (
                  <div className="page-break-inside-avoid">
                    <h2 className="text-base font-bold text-slate-900 uppercase tracking-widest border-b-[2px] border-slate-900 pb-2 mb-5 flex items-center gap-3">
                      <span className="w-1.5 h-1.5 bg-slate-800 rounded-full inline-block print:bg-slate-800" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}></span>
                      {t.workExp}
                    </h2>
                    <div className="flex flex-col gap-6">
                      {experiences.map(ex => (
                        <div key={ex.id} className="grid grid-cols-[130px_1fr] gap-x-6 print:grid-cols-[130px_1fr] print:gap-x-6 relative page-break-inside-avoid">
                          <div className="text-slate-600 font-semibold text-[13px] mt-0.5">
                            <span className="block"><EditField value={ex.from} isEditing={isEditing} onChange={(v: string) => updateItem(experiences, setExperiences, ex.id, 'from', v)} /> - <EditField value={ex.to} isEditing={isEditing} onChange={(v: string) => updateItem(experiences, setExperiences, ex.id, 'to', v)} /></span>
                          </div>
                          <div>
                            <EditField as="h3" value={ex.position} isEditing={isEditing} onChange={(v: string) => updateItem(experiences, setExperiences, ex.id, 'position', v)} className="font-bold text-slate-900 text-[14px] mb-0.5" />
                            <div className="font-medium text-slate-700 mb-2 text-[13px] print:text-slate-700">
                              <EditField value={ex.company} isEditing={isEditing} onChange={(v: string) => updateItem(experiences, setExperiences, ex.id, 'company', v)} />
                              {(ex.company && ex.city) && <span className="mx-1.5 text-slate-400">|</span>}
                              <EditField value={ex.city} isEditing={isEditing} onChange={(v: string) => updateItem(experiences, setExperiences, ex.id, 'city', v)} className="text-slate-500"/>
                            </div>
                            {ex.description && (
                              <EditField as="div" value={ex.description} isEditing={isEditing} onChange={(v: string) => updateItem(experiences, setExperiences, ex.id, 'description', v)} className="text-slate-600 whitespace-pre-wrap leading-relaxed block text-[13px]" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Education */}
                {education.length > 0 && (
                  <div className="page-break-inside-avoid">
                    <h2 className="text-base font-bold text-slate-900 uppercase tracking-widest border-b-[2px] border-slate-900 pb-2 mb-5 flex items-center gap-3">
                      <span className="w-1.5 h-1.5 bg-slate-800 rounded-full inline-block print:bg-slate-800" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}></span>
                      {t.educationList}
                    </h2>
                    <div className="flex flex-col gap-6">
                      {education.map(ed => (
                        <div key={ed.id} className="grid grid-cols-[130px_1fr] gap-x-6 print:grid-cols-[130px_1fr] print:gap-x-6 relative page-break-inside-avoid">
                          <div className="text-slate-600 font-semibold text-[13px] mt-0.5">
                            <span className="block"><EditField value={ed.from} isEditing={isEditing} onChange={(v: string) => updateItem(education, setEducation, ed.id, 'from', v)} /> - <EditField value={ed.to} isEditing={isEditing} onChange={(v: string) => updateItem(education, setEducation, ed.id, 'to', v)} /></span>
                          </div>
                          <div>
                            <EditField as="h3" value={ed.major} isEditing={isEditing} onChange={(v: string) => updateItem(education, setEducation, ed.id, 'major', v)} className="font-bold text-slate-900 text-[14px] mb-0.5" />
                            <div className="font-medium text-slate-700 mb-2 text-[13px] print:text-slate-700">
                              <EditField value={ed.school} isEditing={isEditing} onChange={(v: string) => updateItem(education, setEducation, ed.id, 'school', v)} />
                              {(ed.school && ed.city) && <span className="mx-1.5 text-slate-400">|</span>}
                              <EditField value={ed.city} isEditing={isEditing} onChange={(v: string) => updateItem(education, setEducation, ed.id, 'city', v)} className="text-slate-500" />
                            </div>
                            {ed.description && (
                              <EditField as="div" value={ed.description} isEditing={isEditing} onChange={(v: string) => updateItem(education, setEducation, ed.id, 'description', v)} className="text-slate-600 whitespace-pre-wrap leading-relaxed block text-[13px]" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Certificates */}
                {certificates.length > 0 && (
                  <div className="page-break-inside-avoid">
                    <h2 className="text-base font-bold text-slate-900 uppercase tracking-widest border-b-[2px] border-slate-900 pb-2 mb-5 flex items-center gap-3">
                      <span className="w-1.5 h-1.5 bg-slate-800 rounded-full inline-block print:bg-slate-800" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}></span>
                      {t.certificates}
                    </h2>
                    <ul className="text-[13px] text-slate-700 space-y-2">
                      {certificates.map(cert => (
                        <li key={cert.id} className="flex gap-2">
                          <span className="text-slate-400 mt-0.5">•</span>
                          <EditField value={cert.name} isEditing={isEditing} onChange={(v: string) => updateItem(certificates, setCertificates, cert.id, 'name', v)} className="flex-1" />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Footer / Signature Area */}
                <div className="mt-auto pt-16 flex justify-between items-end text-[13px] text-slate-600 print:text-slate-600 page-break-inside-avoid">
                  <div>
                    <p className="mb-1">{formData.city ? `${formData.city},` : <span className="opacity-50">{t.placeAndDate}</span>} {new Date().toLocaleDateString(currentLang)}</p>
                  </div>
                  <div className="text-center">
                    <div className="border-t border-slate-600 pt-2 w-48 mx-auto">
                      <p className="font-medium text-slate-800">{formData.firstName} {formData.lastName}</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}
        
      </div>
    </div>
  );
};
