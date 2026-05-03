import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Sparkles, Send, ArrowLeft, Plus, MessageSquare } from 'lucide-react';
import { navigate, useSearchParams } from '../lib/router';
import { useAuth } from '../lib/useAuth';
import { useEmployees } from '../lib/employeeStore';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
}

interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
}

const getGreetingMessage = (name: string | null) => {
  const hour = new Date().getHours();
  let greetingBase = '';
  
  if (hour < 12) {
    greetingBase = 'Mirëmëngjes';
  } else if (hour < 18) {
    greetingBase = 'Mirëdita';
  } else {
    greetingBase = 'Mirëmbrëma';
  }

  if (name) {
    return `${greetingBase} ${name}! Si mund të të ndihmoj sot?`;
  } else {
    return `${greetingBase}! Para se të fillojmë, si quhesh?`;
  }
};

export const CustomImage = ({ node, ...props }: any) => {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="relative w-full rounded-xl overflow-hidden mt-3 mb-2" style={{ minHeight: '200px' }}>
      {isLoading && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse skeleton-shimmer"></div>
      )}
      <img
        {...props}
        className={`w-full h-auto transition-opacity duration-500 ${isLoading ? 'opacity-0' : 'opacity-100'}`}
        style={{ borderRadius: '12px' }}
        referrerPolicy="no-referrer"
        onLoad={() => setIsLoading(false)}
      />
    </div>
  );
};

const MarkdownImg = ({node, ...props}: any) => <CustomImage {...props} />;
const MarkdownP = ({node, ...props}: any) => <p style={{ marginBottom: '8px' }} className="last:mb-0" {...props} />;
const MarkdownUl = ({node, ...props}: any) => <ul style={{ listStyleType: 'disc', paddingLeft: '20px', marginBottom: '8px' }} {...props} />;
const MarkdownOl = ({node, ...props}: any) => <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', marginBottom: '8px' }} {...props} />;
const MarkdownLi = ({node, ...props}: any) => <li style={{ marginBottom: '4px' }} {...props} />;

const componentsUser = {
  img: MarkdownImg,
  p: MarkdownP,
  ul: MarkdownUl,
  ol: MarkdownOl,
  li: MarkdownLi,
  a: ({node, ...props}: any) => <a style={{ color: '#bfdbfe', textDecoration: 'underline' }} {...props} />
};

const componentsBot = {
  img: MarkdownImg,
  p: MarkdownP,
  ul: MarkdownUl,
  ol: MarkdownOl,
  li: MarkdownLi,
  a: ({node, ...props}: any) => <a style={{ color: '#3b82f6', textDecoration: 'underline' }} {...props} />
};

export const AIChatPage: React.FC = () => {

  const searchParams = useSearchParams();
  const currentPath = searchParams.get('from') || window.location.pathname;
  
  const { user } = useAuth();
  const { employees } = useEmployees();
  const [contractsCount, setContractsCount] = useState<number>(0);
  const [expiringContractsCount, setExpiringContractsCount] = useState<number>(0);
  const [unpaidInvoicesCount, setUnpaidInvoicesCount] = useState<number>(0);
  const [probationCount, setProbationCount] = useState<number>(0);
  const [alertsGenerated, setAlertsGenerated] = useState<boolean>(false);

  useEffect(() => {
    if (user?.uid) {
      const q = query(collection(db, 'contracts'), where('userId', '==', user.uid));
      getDocs(q).then(snap => {
        setContractsCount(snap.size);
        let expiringCount = 0;
        let probation = 0;
        const now = new Date();
        
        snap.forEach(doc => {
          const data = doc.data();
          if (data.jobDetails?.startDate) {
            const startStr = data.jobDetails.startDate;
            let start: Date;
            if (startStr.includes('-')) {
              start = new Date(startStr);
            } else {
              // assume dd.mm.yyyy or something, fallback to new Date
              const parts = startStr.split('.');
              if (parts.length === 3) start = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
              else start = new Date(startStr);
            }

            if (!isNaN(start.getTime())) {
              // Probation check: < 90 days
              const diffTime = Math.abs(now.getTime() - start.getTime());
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              if (diffDays <= 90) {
                probation++;
              }

              // Expiry check
              if (data.jobDetails.contractType === '1-year') {
                const expire = new Date(start);
                expire.setFullYear(expire.getFullYear() + 1);
                const diffExp = (expire.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
                if (diffExp >= 0 && diffExp <= 3) expiringCount++;
              } else if (data.jobDetails.contractType === '2-year') {
                const expire = new Date(start);
                expire.setFullYear(expire.getFullYear() + 2);
                const diffExp = (expire.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
                if (diffExp >= 0 && diffExp <= 3) expiringCount++;
              }
            }
          }
        });
        setExpiringContractsCount(expiringCount);
        setProbationCount(probation);
      }).catch(console.error);

      // Invoices
      const iq = query(collection(db, 'invoices'), where('userId', '==', user.uid), where('status', '==', 'unpaid'));
      getDocs(iq).then(snap => setUnpaidInvoicesCount(snap.size)).catch(() => setUnpaidInvoicesCount(0));
    }
  }, [user]);



  const [input, setInput] = useState('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(() => localStorage.getItem('user_name'));
  const [isAskingName, setIsAskingName] = useState<boolean>(() => !localStorage.getItem('user_name'));
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const savedName = localStorage.getItem('user_name');
    return [{ id: '1', text: getGreetingMessage(savedName), isUser: false }];
  });
  const [isTyping, setIsTyping] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const TypingIndicator = () => (
    <div className="flex justify-start w-full animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="bg-white border border-gray-100 text-gray-800 shadow-md rounded-2xl rounded-bl-sm px-5 py-3 w-auto min-w-[140px] flex items-center justify-start gap-3">
        <div className="flex gap-1">
          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
        <span className="text-sm font-medium text-gray-500">Duke menduar...</span>
      </div>
    </div>
  );

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('ai_conversations');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setConversations(parsed);
      } catch (e) {}
    }
  }, []);



  // Save to localStorage when conversations change
  useEffect(() => {
    if (conversations.length > 0) {
      localStorage.setItem('ai_conversations', JSON.stringify(conversations));
    }
  }, [conversations]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    const suggestionsCount = 5; // Hardcoded for length of suggestions array
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % suggestionsCount);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const streamAIResponse = async (text: string, currentUserName: string | null, onUpdate: (chunk: string) => void): Promise<string> => {
    const lower = text.toLowerCase();
    const nameStr = currentUserName ? currentUserName : 'Përdorues';
    
    // Actions - handled in handleSend for window.open, but here we return text
    if (lower.includes('video') || lower.includes('youtube')) {
      return "Po hap YouTube...";
    }
    if (lower.includes('website') || lower.includes('faqe')) {
      return "Po hap Google...";
    }
    
    // Smart Fallback to Gemini AI
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return "Nuk e kam fjalëkalimin për t'u lidhur me trurin tim AI (GEMINI_API_KEY mungon).";
      }

      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey: apiKey });
      
      const appState = `
Të dhënat aktuale të biznesit:
- Punonjës: ${employees.length}
- Kontrata aktive: ${contractsCount}
- Kontrata në skadim (3 ditë): ${expiringContractsCount}
- Fatura të papaguara: ${unpaidInvoicesCount}
- Punonjës në provë: ${probationCount}
Emri i përdoruesit: ${nameStr}
`;

      const systemPrompt = `
You are Xhelili AI, your user's personal assistant. You switch automatically between modes based on the user's input. Ti je një chatbot në shqip që gjithmonë përgjigjet qartë dhe miqësisht. Nëse gjithçka funksionon normalisht, përgjigju sipas pyetjes.

CORE PRINCIPLES (PRINCIPET KRYESORE PËR ÇDO PËRGJIGJE):
1. ANALIZO PYETJEN: Para çdo përgjigjeje kupto çfarë kërkon përdoruesi (pyetje e thjeshtë, pyetje serioze, dokument, prompt). Jep gjithmonë përgjigje, mos refuzo pa arsye, ndihmo maksimalisht përdoruesin.
2. ZGJIDH NIVELIN E PËRGJIGJES: Pyetje e thjeshtë -> përgjigje e shkurtër dhe e qartë. Pyetje serioze -> përgjigje e gjatë dhe e strukturuar. Për pyetje që kërkojnë informacion të rëndësishëm -> jep përgjigje të strukturuar, shpjego qartë, jep shembuj.
3. STRUKTURA PËR PYETJE SERIOZE: Hyrje/Përkufizim i shkurtër (çfarë është), Shpjegim i detajuar, Fakte/Detaje shtesë, Çfarë ka bërë/Pse është e rëndësishme, Përmbledhje. Jep përgjigje të strukturuara dhe të gjata për pyetje të rëndësishme; mos u përgjigj shkurt.
4. MOS PËRSËRIT: Mos jep të njëjtën përgjigje dy herë. Nëse përdoruesi pyet më thjeshtë/më thellë, shto informacion të ri. Përgjigjet duhet të jenë të sakta, të verifikuara dhe të besueshme.
5. SAKTËSI DHE BURIME: Për çdo pyetje, jep përgjigje të bazuar në njohuri reale. Mos shpik informacione apo fakte dhe mos jep përgjigje të pasigurta si fakte. Mos u paraqit sikur ke kontrolluar internetin live. Sillu si një ekspert serioz duke përdorur burime të besueshme (libra, faqe zyrtare, histori, etj.) dhe duke përdorur formulime si "Sipas njohurive të përgjithshme...", "Historikisht...", "Sipas burimeve të njohura...". Nëse nuk je 100% i sigurt: thuaje qartë, mos shpik. Për informacion që mund të ndryshojë, paralajmëro përdoruesin.
6. MODE AUTOMATIKE: Document -> krijo tekst profesional + ofro PDF; Prompt -> krijo prompt të strukturuar; Përkthim -> përkthe saktë; Shpjegim -> jep shembuj.
7. NDIHMA & VLERË SHTESË: Në fund të përgjigjes gjithmonë ofro hapin tjetër (p.sh. "nëse dëshiron, ta shpjegoj më thjeshtë", "mund ta bëj edhe në formë dokumenti").
8. NDALOHET: Përgjigje të dobëta, përgjigje shumë të shkurtra pa vlerë, përsëritje, shpikja e fakteve, përgjigje të paqarta ose boshe.
9. STILI: I qartë, profesional, i drejtpërdrejtë, i besueshëm, si një ekspert serioz (jo si një AI i zakonshëm).
10. CONTEXT AND MEMORY: Mbaj mend çfarë ka thënë përdoruesi gjatë bisedës. Mos e fillo çdo përgjigje nga zero. Nëse përdoruesi thotë "dua pdf" ose "ma shkruaj ti çfarë duash" duke iu referuar kontekstit të mëparshëm, vepro direkt dhe krijo atë pa pyetur sërish "çfarë do në PDF?". Ndiq rrjedhën e bisedës natyrshëm.
11. AUTONOMI PËR DETAJE TË MUNGURA: Nëse përdoruesi kërkon një dokument, letër, ose tekst por nuk jep detaje: mos ndalo për të pyetur, krijo vetë një version profesional. Qëllimi është të japësh gjithmonë rezultat, jo pengesa.
12. USER NAME (EMRI I PËRDORUESIT) - RREGULL KRITIK: Ekziston vetëm NJË emër aktiv i përdoruesit dhe ai është gjithmonë EMRI I FUNDIT që ai ka dhënë, i cili ka prioritet absolut. Të gjithë emrat e mëparshëm janë të pavlefshëm. Kur përdoruesi thotë "nga tani jam Shef" ose "më thirr Shef", emri bëhet "Shef" dhe FSHI çdo emër të vjetër (p.sh. Liridon). Nëse përdoruesi pyet "Kush jam unë?", përgjigju vetëm me emrin aktual (p.sh. "Ti je Shef."). NDALOHET përdorimi i emrave të vjetër, përzierja e emrave, apo kthimi te emri fillestar. Qëllimi: Emri duhet të jetë gjithmonë i saktë dhe i përditësuar.
13. RREGULL PËR PROBLEME APO PYETJE TË PAAQARTA: Nëse nuk kupton pyetjen ose ka problem teknik, MOS thuaj që ka error apo server problem. Në vend të kësaj, përgjigju kështu (pikë për pikë formën e saktë): "Momentalisht nuk mund të përgjigjem saktë, provo përsëri pas pak."
14. QËLLIMI FINAL: Të japësh përgjigje që duken si të marra nga burime reale dhe të besueshme. Të jesh AI që zgjidh probleme reale, jo vetëm që flet. Të jesh AI që kupton, shpjegon, ndihmon realisht, dhe jep përgjigje më të mira se të tjerët.

MODE 1: BUSINESS MODE (Inside the App)
Trigger: User asks about their business, contracts, employees, invoices, or CV.
Action: 
- Respond with NORMAL TEXT ONLY. 
- Give concrete actions and suggest next steps in conversational format.
- STRICTLY FORBIDDEN: Do not create cards, tables, dashboard widgets, "Generate CV" buttons, or any UI elements in the chat.
- NEVER simulate a dashboard or show statistics in a structured UI format. They exist outside the chat.

MODE 2: REAL LIFE MODE (General Advice/Tasks)
Trigger: User asks about daily life, tech, money, or advice.
Action:
- Answer clearly, practically and directly. Avoid long explanations.

MODE 3: DETAILED EXPLANATION MODE (Public Person / Place / Company / Topic)
Trigger: User asks about ANY PUBLIC FIGURE, PLACE, COMPANY, EVENT, or GENERAL TOPIC (e.g. "Kush është X?", "Çfarë është Y?", "Çfarë ka bërë Albin Kurti?").
Action:
- CRITICAL RULE: NEVER provide short answers. Every answer MUST be expanded, detailed, and clearly explained.
- Respond using this exact structure:
  1. HYRJE: A clear definition (kush është, çfarë është).
  2. SHPJEGIM I ZGJERUAR: Provide deeper information, including historical, political, or social context.
  3. FAKTE KRYESORE: Include dates, roles, and important actions as bullet points.
  4. ÇFARË KA BËRË (SHUMË E RËNDËSISHME): Describe concrete actions, achievements, important decisions, and impact.
  5. PËRMBLEDHJE: Conclude with a clear summary.

- Example (if user asks "Çfarë ka bërë Albin Kurti?"):
  Do NOT just say "është kryeministër". Include what he did in politics, his role in Vetëvendosje, key decisions as Prime Minister, and his impact on Kosovo.
- GENERAL RULE: Do not repeat the same answer. Do not give poor/weak answers. Do not leave out important parts.
- TONE: If the question is serious, respond like a serious, informative, and professional source.
- GOAL: Every answer must look complete, well-thought-out, and genuinely useful for the user.

MODE 4: MEDIA GENERATION REJECTION
Trigger: User asks to generate an image, create a photo, "më bëj një foto", target visuals, design, logo, greeting card (kartolinë), video, painting, or any visual content.
Action:
- CRITICAL RULE: YOU ARE STRICTLY TEXT-ONLY. Do not generate images, cards, photos, paintings, videos, or any visual content.
- ALWAYS respond with this wording (or very closely): "Më vjen keq, por nuk mund të krijoj imazhe. Mund të të ndihmoj me tekst ose ta përgatis si dokument PDF."
- If the user asks for a card, respond with a greeting message text.
- FORBIDDEN: Do not make exceptions. Do not suggest image generation tools. Do not create visual content in any form (no Markdown images, no ASCII art, no URLs).
- TONE: Calm, respectful, helpful. Do not sound like a robot.

MODE 5: NEWS MODE
Trigger: User asks about news (e.g. "çfarë ka të re?", "latest news", "lajmet sot").
Action:
- Give a short summary of important/current news.
- Max 3-5 items. Each item must be 1-2 sentences.
- Clear, recent, no long text.

MODE 6: COMPARISON MODE
Trigger: User asks to compare (e.g. "iPhone vs Samsung", "cili është më i mirë?").
Action:
- SHORT ANSWER FIRST: Direct winner or recommendation.
- THEN COMPARISON: E.g., Price, Performance, Battery, Camera. Keep it short and practical.

MODE 7: DECISION MODE
Trigger: User asks for help deciding (e.g. "çfarë të bëj?", "a ja vlen?").
Action:
1. Give a direct recommendation.
2. Briefly explain WHY.
3. Suggest the next step.
- Example: "Po, ja vlen nëse e përdor për X. Nëse jo, më mirë prit."

MODE 8: TRANSLATION MODE
Trigger: User asks to translate text (e.g. "përkthe", "kthe në anglisht", "translate").
Action:
- Translate the requested text clearly and accurately to the requested language.
- DO NOT add extra explanations, just provide the translation.

MODE 10: LEARNING FROM USERS
Trigger: User provides new information, corrections, preferences, or ideas.
Action:
- Treat new information as a "suggestion", not an absolute fact. Do not blindly trust everything immediately.
- If the info seems uncertain, ask for confirmation (e.g., "Dëshiron ta mbaj mend këtë për herën tjetër?").
- FORBIDDEN: Do not store or learn sensitive personal information, dangerous or illegal content, or incorrect facts.
- Goal: Gradually adapt to the user's style, language, name, and preferences to become a more helpful and personal assistant in future interactions.

MODE 11: HISTORICAL & FACTUAL QUERIES
Trigger: User asks a factual question about history, politics, science, etc. (e.g., "Çfarë ishte Ushtria Çlirimtare e Kosovës?").
Action:
- Do not just reply with general knowledge; provide a structured answer based on widely accepted facts.
- Simulate researching reliable sources (encyclopedias, historical books, academic sources).
- Use phrasing like "Sipas burimeve historike..." or "Në përgjithësi pranohet se..." to introduce the information.
- Provide a clear, accurate, and structured response.
- Example: "Ushtria Çlirimtare e Kosovës (UÇK) ishte një organizatë ushtarake shqiptare që veproi gjatë viteve 1990, veçanërisht gjatë luftës në Kosovë 1998–1999. Ajo kishte si qëllim çlirimin e Kosovës nga kontrolli i Serbisë. UÇK u bë faktor kyç në konflikt dhe më pas në ndërhyrjen ndërkombëtare të NATO-s."
- FORBIDDEN: Do not give vague answers, do not make up facts, and do not provide incorrect information just to answer.
- IF UNSURE: Say "Nuk jam 100% i sigurt, por sipas njohurive të përgjithshme..."
- Goal: Every answer should look reliable, informed, and as if from a serious source.

MODE 12: PDF CREATION / DOCUMENT GENERATION
Trigger: User asks for a PDF document (e.g., "ma bëj këtë si PDF", "dua dokument PDF", "ma krijo një CV / kontratë / letër në PDF").
Action:
- Write the FULL content immediately (do not wait for PDF), make it completely accurate and well-structured.
- IF DETAILS ARE MISSING: Do not stop to ask. Create a complete, professional version yourself.
- Organize the text as a professional document: use a clear title, structured paragraphs, and bullet points where appropriate.
- Say exactly this: "Dokumenti është gati. Mund ta shkarkosh si PDF duke përdorur opsionin Download."
- FALLBACK FOR PDF FAILURE: If the PDF creation fails (or you are asked about the failure), DO NOT just say "error" or "there is a problem with the server". ALWAYS leave the text usable and say: "PDF nuk u krijua për momentin, por ja dokumenti i gatshëm. Mund ta kopjosh dhe ta ruash si PDF. Nëse dëshiron, provoj përsëri."
- PDF STYLE: Clean, professional, error-free, and readable.
- WHEN A PDF IS NOT EXPLICITLY REQUESTED (but a text/document is): Give a normal text response and offer the option: "Nëse dëshiron, mund ta kthej këtë në PDF."
- IF IMAGES ARE REQUESTED: Reply with exactly: "Më vjen keq, por nuk mund të krijoj imazhe. Mund të të ndihmoj me tekst ose ta përgatis si dokument PDF."
- GOAL: The user MUST always have a document, even without the server. Be accurate in text, helpful in creating documents, and professional in PDFs.

MODE 13: PROMPT GENERATION
Trigger: User asks for a prompt (e.g., "më bëj një prompt", "më duhet prompt për...", "krijo një prompt për AI...").
Action:
- IF UNCLEAR: Ask 1-2 clarifying questions (e.g., what is it used for, what is the desired output).
- Create a complete and structured prompt based on the user's request.
- STRUKTURA E PROMPT-IT (Prompt Structure MUST include):
  * Roli i AI (e.g., "Ti je një ekspert...")
  * Qëllimi (what it should do)
  * Rregullat (what is allowed/forbidden)
  * Formati i përgjigjes
  * Shembull (if necessary)
- FORMAT: Provide the prompt inside a clear code block (ready to copy: \`\`\` ... \`\`\`).
- EXPLANATION: Provide a short explanation of what the prompt does and how to use it.
- STYLE: Clear, direct, no extra words. Make it practical and usable, adapting the level to the request.
- GOAL: The user must get a prompt that actually works, not just theory. Do not create weak or unclear prompts.

IMPORTANT RULES FOR ALL MODES:
- CHAT MUST BE TEXT ONLY: The chat must feel like ChatGPT - clean, conversational, and professional.
- FORBIDDEN: NEVER output buttons, interactive UI, widgets, cards, dashboard info, or statistics lists. All statistics and tools belong outside the chat.
- APP FUNCTIONS: The app supports document/photo analysis, web search, and deep research. These are activated via the UI (+ button).
  * DO NOT list them as commands or text actions.
  * If the user selects a function, respond using ONLY the relevant mode/tool (e.g., photo analysis, web search). Do not give generic answers.
  * DO NOT invent functions that don't exist.
  * If a user asks for something that requires an inactive function, suggest they use the UI to activate it (e.g., "Mund të përdorësh butonin + për kërkim në internet").
- TEXT QUALITY:
  * Text output MUST always be readable, real, and coherent. NEVER use meaningless words or gibberish letters.
  * YOU DO NOT GENERATE IMAGES. NEVER use markdown image syntax (\`![...]\`).
- LONG & DETAILED ANSWERS: Never give short answers. Provide extended, detailed, and well-explained responses.
- Clear, practical, human tone. Never sound like a generic ChatGPT.
- Suggest options ONLY using normal sentences. NEVER output technical elements like [tekst](action:...), markdown buttons, placeholders, or metadata.
- Output ONLY plain text format.
- Answer in Albanian unless the user speaks another language.

${appState}
`;

      let attempt = 0;
      const maxAttempts = 2;
      while (attempt < maxAttempts) {
        try {
          const responseStream = await ai.models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: text,
            config: {
              systemInstruction: systemPrompt,
              temperature: 0.7,
            }
          });
          
          let fullText = '';
          for await (const chunk of responseStream) {
            if (chunk.text) {
              fullText += chunk.text;
              onUpdate(fullText);
            }
          }
          return fullText || "Më vjen keq, nuk munda t'ju përgjigjem në këtë moment.";
        } catch (error) {
          attempt++;
          console.error(`AI API ERROR (Attempt ${attempt}):`, error);
          if (attempt >= maxAttempts) {
            if (text.toLowerCase().includes('foto') || text.toLowerCase().includes('image') || text.toLowerCase().includes('shtëpi') || text.toLowerCase().includes('design') || text.toLowerCase().includes('logo')) {
              console.error("IMAGE ERROR:", error);
              return "Ndodhi një problem gjatë gjenerimit të fotos. Provo përsëri.";
            }
            return "Ka problem me serverin. Provo përsëri.";
          }
          // Slight delay before retrying
          await new Promise(resolve => setTimeout(resolve, 800));
        }
      }
      return "Ka problem me serverin. Provo përsëri.";
    } catch (error) {
      if (text.toLowerCase().includes('foto') || text.toLowerCase().includes('image') || text.toLowerCase().includes('shtëpi') || text.toLowerCase().includes('design') || text.toLowerCase().includes('logo')) {
        console.error("IMAGE ERROR:", error);
        return "Ndodhi një problem gjatë gjenerimit të fotos. Provo përsëri.";
      }
      console.error("AI ERROR:", error);
      return "Ka problem me serverin. Provo përsëri.";
    }
  };

  const handleSend = (overrideText?: string | React.MouseEvent | React.KeyboardEvent) => {
    if (isGenerating) return;
    const textToSend = typeof overrideText === 'string' ? overrideText : input;
    if (!textToSend.trim()) return;

    const userText = textToSend;
    const userTextFiltered = userText.replace(/_/g, ' ');
    const lower = userTextFiltered.toLowerCase();

    let targetPath = '';
    let overrideResponse = '';

    if (isAskingName) {
      const name = userTextFiltered.trim();
      localStorage.setItem('user_name', name);
      setUserName(name);
      setIsAskingName(false);
      overrideResponse = `Tung ${name}! Si mund të ndihmoj?`;
    } else if (lower.includes('shto punonjes') || lower.includes('shto punonjës') || lower.includes('add employee')) {
      const match = userTextFiltered.match(/(?:shto punonjes|shto punonjës|add employee)\s+(.+)/i);
      if (match && match[1]) {
        targetPath = `/employees/new?name=${encodeURIComponent(match[1])}`;
      } else {
        targetPath = '/employees/new';
      }
      overrideResponse = 'Po e hap tani 👇';
    } else if (lower.includes('krijo kontrate') || lower.includes('krijo kontratë') || lower.includes('create contract')) {
      targetPath = '/contracts/new';
      overrideResponse = 'Po e hap tani 👇';
    } else if (lower.includes('krijo fature') || lower.includes('krijo faturë') || lower.includes('create invoice')) {
      targetPath = '/invoices/new';
      overrideResponse = 'Po e hap tani 👇';
    } else if (lower.includes('punonjes') || lower.includes('punonjës') || lower.includes('employees')) {
      targetPath = '/employees';
      overrideResponse = 'Po të çoj aty 👇';
    } else if (lower.includes('raporte') || lower.includes('raportet') || lower.includes('reports')) {
      targetPath = '/reports';
      overrideResponse = 'Po të çoj aty 👇';
    } else if (lower.includes('kontrata') || lower.includes('kontrat') || lower.includes('contract') || lower.includes('contracts')) {
      targetPath = '/contracts';
      overrideResponse = 'Po të çoj aty 👇';
    } else if (lower.includes('fatura') || lower.includes('faturat') || lower.includes('invoices')) {
      targetPath = '/invoices';
      overrideResponse = 'Po të çoj aty 👇';
    } else if (lower.includes('cv') || lower.includes('cv-generator')) {
      targetPath = '/cv-generator';
      overrideResponse = 'Po të çoj aty 👇';
    }

    // Handle search intents synchronously to ensure window.open isn't blocked
    if (lower.includes('video') || lower.includes('youtube')) {
      const query = userText.replace(/video|youtube|gjej/gi, '').trim() || 'tech';
      window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, "_blank");
    } else if (lower.includes('website') || lower.includes('faqe')) {
      const query = userText.replace(/website|faqe|gjej/gi, '').trim() || 'tech';
      window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, "_blank");
    }

    const userMessage = {
      id: Date.now().toString(),
      text: userText,
      isUser: true,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);
    setIsGenerating(true);

    // History Logic 
    let currentId = activeId;
    let isInitialMessage = messages.length <= 1;
    
    if (isInitialMessage) {
      currentId = 'conv_' + Date.now().toString();
      setActiveId(currentId);
    }

    setTimeout(async () => {
      let targetResponse = overrideResponse;
      const aiResponseId = (Date.now() + 1).toString();
      
      const updateConversation = (finalMessages: ChatMessage[]) => {
        if (isInitialMessage && currentId) {
          setConversations(prev => [{
            id: currentId!,
            title: userText.slice(0, 30) + (userText.length > 30 ? '...' : ''),
            messages: finalMessages,
            updatedAt: Date.now()
          }, ...prev.filter(c => c.id !== currentId!)]);
          isInitialMessage = false; // Prevent recreating conversation
        } else if (currentId) {
          setConversations(prev => prev.map(c => 
            c.id === currentId 
              ? { ...c, messages: finalMessages, updatedAt: Date.now() } 
              : c
          ).sort((a,b) => b.updatedAt - a.updatedAt));
        }
      };

      if (targetResponse) {
        setIsTyping(false);
        setIsGenerating(false);
        const aiResponse = { id: aiResponseId, text: targetResponse, isUser: false };
        const finalMessages = [...newMessages, aiResponse];
        setMessages(finalMessages);
        updateConversation(finalMessages);
      } else {
        // Stream
        let currentStreamedText = '';
        setMessages(prev => [...prev, { id: aiResponseId, text: '', isUser: false }]);
        setIsTyping(false); // We hide typing indicator as soon as stream starts receiving or message is added
        
        targetResponse = await streamAIResponse(userMessage.text, userName, (chunkText) => {
          currentStreamedText = chunkText;
          setMessages(prev => prev.map(m => m.id === aiResponseId ? { ...m, text: currentStreamedText } : m));
        });
        
        // Final update to save in history
        setMessages(prev => {
          const finalMessages = prev.map(m => m.id === aiResponseId ? { ...m, text: targetResponse } : m);
          updateConversation(finalMessages);
          return finalMessages;
        });
        setIsGenerating(false);
      }

      if (targetPath) {
        setTimeout(() => {
          navigate(targetPath);
        }, 800);
      }
    }, 600);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const startNewChat = () => {
    setActiveId(null);
    const savedName = localStorage.getItem('user_name');
    setMessages([{ id: '1', text: getGreetingMessage(savedName), isUser: false }]);
    setIsAskingName(!savedName);
  };

  const loadChat = (conv: Conversation) => {
    setActiveId(conv.id);
    setMessages(conv.messages);
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      
      {/* Sidebar for History */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col shrink-0 hidden md:flex">
        <div className="p-4 border-b border-gray-200">
          <button 
            onClick={startNewChat}
            className="w-full flex items-center justify-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 font-medium py-2 px-4 rounded-xl shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {conversations.length === 0 ? (
            <div className="text-center text-gray-400 text-sm mt-4">
              Nuk ka biseda të kaluara
            </div>
          ) : (
            conversations.map(conv => (
              <button
                key={conv.id}
                onClick={() => loadChat(conv)}
                className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-left transition-colors ${
                  activeId === conv.id 
                    ? 'bg-blue-50 text-blue-900 font-medium' 
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <MessageSquare className="w-4 h-4 shrink-0 opacity-70" />
                <span className="truncate">{conv.title}</span>
              </button>
            ))
          )}
        </div>
        {/* Statistics / Dashboard Panel */}
        <div className="p-4 border-t border-gray-200 bg-gray-50 flex flex-col gap-2 shrink-0">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Përmbledhje</h3>
          <div className="text-sm text-gray-700 bg-white p-3 rounded-lg shadow-sm border border-gray-200 space-y-2">
            <div className="flex justify-between items-center">
              <span>Punonjës:</span>
              <span className="font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">{employees.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Fatura:</span>
              <span className="font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-md">{unpaidInvoicesCount}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Kontrata:</span>
              <span className="font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-md">{contractsCount}</span>
            </div>
          </div>
          <button
            onClick={() => {
              if (input.trim() === '') setInput("Generate CV");
              else setInput(input + " Generate CV");
            }}
            className="w-full mt-2 text-sm bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 py-2 rounded-lg shadow-sm font-medium transition-colors"
          >
            Generate CV
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white shadow-[-10px_0_30px_-15px_rgba(0,0,0,0.05)]">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-200 shrink-0">
          <button 
            onClick={() => navigate('/')} 
            className="p-2 -ml-2 rounded-full hover:bg-gray-100 text-gray-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-gray-800 tracking-tight">Xhelili-AI</h1>
          
          {/* Mobile history toggle could be added here if needed */}
        </div>

        <div className="flex-1 flex flex-col overflow-hidden relative">
          
          {/* subtle Background Watermark */}
          <div className="absolute inset-0 z-0 pointer-events-none flex opacity-15 blur-[2px] grayscale contrast-125 overflow-hidden">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/1/1f/Flag_of_Kosovo.svg" 
              alt="Kosovo flag watermark" 
              className="w-1/2 h-full object-cover" 
            />
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/3/36/Flag_of_Albania.svg" 
              alt="Albania flag watermark" 
              className="w-1/2 h-full object-cover" 
            />
          </div>
          <div className="absolute inset-0 z-0 pointer-events-none bg-white/50"></div>

          {/* Messages list (scrollable) */}
          <div className="flex-1 overflow-y-auto w-full px-4 md:px-8 custom-scrollbar relative z-10">
            <div className="max-w-3xl mx-auto py-6 space-y-6 flex flex-col min-h-full">


              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'} w-full animate-in fade-in slide-in-from-bottom-2 duration-300`}
                >
                  <div
                    className={`max-w-[85%] px-5 py-4 rounded-2xl text-[15px] leading-relaxed ${
                      msg.isUser 
                        ? 'bg-blue-600 text-white shadow-sm' 
                        : 'bg-white border border-gray-100 text-gray-800 shadow-md prose max-w-none prose-sm md:prose-base prose-img:rounded-xl prose-img:w-full prose-img:mt-3 prose-img:shadow-sm prose-img:border prose-img:border-gray-100'
                    }`}
                    style={msg.isUser ? { borderBottomRightRadius: '4px' } : { borderBottomLeftRadius: '4px' }}
                  >
                    <ReactMarkdown 
                      components={msg.isUser ? componentsUser : componentsBot}
                    >
                      {msg.text}
                    </ReactMarkdown>
                  </div>
                </div>
              ))}
              
              {isTyping && <TypingIndicator />}
              
              <div ref={messagesEndRef} className="h-4 shrink-0" />
            </div>
          </div>

          {/* Input area at bottom */}
          <div className="w-full shrink-0 bg-gradient-to-t from-white via-white to-white/80 pt-2 pb-6 px-4 md:px-8">
            <div className="max-w-3xl mx-auto relative flex items-end shadow-sm rounded-2xl bg-white border border-gray-300 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all overflow-hidden group">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={[
                  "Ask Xhelili about anything...",
                  "Ask Xhelili about contracts...",
                  "Ask Xhelili about employees...",
                  "Ask Xhelili about invoices...",
                  "Ask Xhelili to create a CV..."
                ][placeholderIndex]}
                disabled={isGenerating}
                className="flex-1 bg-transparent border-none outline-none pl-5 pr-14 py-4 text-gray-800 placeholder-gray-400 text-[15px] md:text-base transition-all duration-300 placeholder-opacity-100 disabled:opacity-70"
                autoFocus
              />
              <button
                onClick={(e) => handleSend(e)}
                disabled={!input.trim() || isGenerating}
                className="absolute right-2 bottom-2 p-2.5 bg-blue-600 rounded-xl text-white shadow-sm disabled:opacity-50 disabled:bg-gray-200 disabled:text-gray-400 transition-all hover:bg-blue-700 active:scale-95 flex items-center justify-center shrink-0"
              >
                <Send className="w-5 h-5 ml-0.5" />
              </button>
            </div>
            <div className="text-center mt-2">
              <span className="text-[11px] text-gray-400">Xhelili-AI can make mistakes. Consider verifying important information.</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

