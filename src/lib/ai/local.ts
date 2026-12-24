import type { Content } from "@/types/content";
import type { Chunk } from "./knowledge";
import { search, terms } from "./search";
import { formatDate } from "@/lib/utils";
export type Lang = "en" | "te" | "hi";
export interface Action { label: string; href: string }
export interface Reply { text: string; sources: { title: string; href: string }[]; actions: Action[]; found: boolean }
export const detectLang = (s: string): Lang | null => (/[\u0C00-\u0C7F]/.test(s) ? "te" : /[\u0900-\u097F]/.test(s) ? "hi" : null);
type Intent = "greet" | "who" | "education" | "skills" | "projects" | "contact" | "certs" | "photo" | "ambition" | "you" | "salary" | "experience";
const rules: [Intent, RegExp][] = [
  ["you", /\b(are you|who made you|human|real person|an ai|which model|chatbot)\b|నువ్వు ఎవరు|तुम कौन|आप कौन/i],
  ["salary", /\b(salary|ctc|age|religion|caste|address|phone number|girlfriend|married|cgpa|gpa|marks|grades?)\b/i],
  ["experience", /\b(internships?|tecninit|work experience|worked at|employment|employer|years of experience|previous jobs?|companies)\b/i],
  ["contact", /\b(contact|email|e-mail|reach|hire|linkedin|get in touch|message him)\b|సంప్రదించ|ఇమెయిల్|संपर्क|ईमेल/i],
  ["certs", /\b(certificat\w*|credential|courses? completed)\b|సర్టిఫికె|प्रमाण ?पत्र|सर्टिफिकेट/i],
  ["education", /\b(education|studie[sd]|study|college|university|degree|diploma|b\.?tech|school)\b|చదువు|విద్య|కాలేజ్|पढ़ा|शिक्षा|कॉलेज/i],
  ["skills", /\b(skills?|tech(nical)? stack|programming languages?|technologies|what can he)\b|నైపుణ్య|స్కిల్|कौशल|स्किल/i],
  ["photo", /\b(photo\w*|camera|gallery)\b|ఫోటో|ఛాయాచిత్ర|फ़?फोटो|फ़ोटो|तस्वीर/i],
  ["ambition", /\b(ambition|goal|career|future|aspir\w+)\b|లక్ష్య|लक्ष्य/i],
  ["projects", /\b(projects?|built|portfolio|apps?|working on)\b|ప్రాజెక్ట్|प्रोजेक्ट|परियोजना/i],
  ["who", /\b(who is|about (uday|him)|introduce|yourself|background|tell me about uday)\b|ఉదయ్ గురించి|ఎవరు|उदय के बारे|कौन है/i],
  ["greet", /^\s*(hi|hello|hey|namaste|good (morning|evening|afternoon))\b|^\s*(నమస్తే|నమస్కారం|హలో|नमस्ते|नमस्कार|हैलो)/i],
];
/** Answers without a language model: facts from the content, or an honest "not on this site". */
export function localReply(q: string, c: Content, chunks: Chunk[], prefer: Lang = "en"): Reply {
  const lang = detectLang(q) ?? prefer, p = c.profile, L = (en: string, te: string, hi: string) => ({ en, te, hi })[lang];
  const one = (id: string) => { const x = chunks.find((k) => k.id === id); return x ? [{ title: x.title, href: x.href }] : []; }, R = (text: string, id: string, ...actions: Action[]): Reply => ({ text, sources: one(id), actions, found: true });
  const named = c.projects.find((x) => q.toLowerCase().includes(x.title.toLowerCase()) || (x.slug.split("-")[0].length > 4 && new RegExp(`\\b${x.slug.split("-")[0]}\\b`, "i").test(q)));
  const intent = rules.find(([, r]) => r.test(q))?.[0], cur = c.education.find((e) => e.status === "current"), past = c.education.find((e) => e.status === "completed");
  if (named && lang === "en" && !["you", "salary"].includes(intent ?? "")) { const aspect = /\b(tables?|database|schema|columns?)\b/i.test(q) ? "-db" : /architect|how does|how is it|work(s|ing)?\b|component/i.test(q) ? "-arch" : /challenge|lesson|learn|difficult|hard/i.test(q) ? "-learn" : /plan|future|next|roadmap/i.test(q) ? "-next" : /problem|why|contribut|role|solve/i.test(q) ? "-why" : null, deep = aspect ? chunks.find((k) => k.id === `p-${named.slug}${aspect}`) : undefined; const more = deep ? `\n\n${deep.text.replace(/^[^.:]+[.:] /, "")}` : ""; return { text: `${named.title}: ${named.summary}\n\nStatus: ${named.status}. ${named.statusNote}${more || `\n\nBuilt with ${named.stack.join(", ")}.`}`, sources: [...one(`p-${named.slug}`), ...(more ? one(deep!.id) : [])], actions: [{ label: `Open ${named.title}`, href: `/projects/${named.slug}` }], found: true }; }
  if (named) return R(L("", `${named.title}: ఇది ఉదయ్ ప్రాజెక్ట్. స్థితి: ${named.status}. వివరాలు ఆంగ్లంలో ఉన్నాయి: ${named.summary}`, `${named.title}: यह उदय का प्रोजेक्ट है। स्थिति: ${named.status}. विवरण अंग्रेज़ी में है: ${named.summary}`), `p-${named.slug}`, { label: named.title, href: `/projects/${named.slug}` });
  switch (intent) {
    case "greet": return R(L("Hello. I am UDAY.AI, an AI guide to this portfolio. I am not Uday. Ask about his projects, studies, skills or certificates.", "నమస్తే. నేను UDAY.AI, ఈ పోర్ట్‌ఫోలియోకు AI గైడ్‌ని. నేను ఉదయ్‌ని కాదు. అతని ప్రాజెక్టులు, చదువు, నైపుణ్యాల గురించి అడగండి.", "नमस्ते। मैं UDAY.AI हूँ, इस पोर्टफ़ोलियो का AI गाइड। मैं उदय नहीं हूँ। उनके प्रोजेक्ट, पढ़ाई या कौशल के बारे में पूछिए।"), "about");
    case "you": return R(L("I am an AI guide, not Uday. At the moment I am running without a language model: I search what is written on this site and return the matching facts.", "నేను AI గైడ్‌ని, ఉదయ్‌ని కాదు. ప్రస్తుతం నేను ఈ సైట్‌లో ఉన్న సమాచారాన్ని వెతికి చెబుతున్నాను.", "मैं एक AI गाइड हूँ, उदय नहीं। अभी मैं इस साइट पर लिखी जानकारी खोजकर बताता हूँ।"), "about");
    case "salary": return { text: L(`That is not on this site, so I cannot answer it. Uday can, at ${p.email}.`, `ఆ సమాచారం ఈ సైట్‌లో లేదు. ఉదయ్‌ని ${p.email} లో అడగండి.`, `यह जानकारी इस साइट पर नहीं है। उदय से ${p.email} पर पूछ सकते हैं।`), sources: [], actions: [{ label: L("Contact Uday", "సంప్రదించండి", "संपर्क करें"), href: "/#contact" }], found: false };
    case "experience": {
      const entry = c.education.find((e) => e.id === "tecninit");
      if (!entry) return { text: "No internship is listed.", sources: [], actions: [], found: false };
      const employer = q.match(/\b(?:at|for|with)\s+([a-z0-9.-]+)/i)?.[1];
      const unknown = employer && !entry.institution.toLowerCase().includes(employer.toLowerCase());
      const reply = R(L(
        `Uday completed an internship in ${entry.field} at ${entry.institution} (${entry.period}). He is open to new internships.`,
        `ఉదయ్ ${entry.institution}లో ${entry.field} ఇంటర్న్‌షిప్ పూర్తి చేశారు (${entry.period}).`,
        `उदय ने ${entry.institution} में ${entry.field} की इंटर्नशिप पूरी की (${entry.period})।`
      ), "edu-tecninit", { label: L("See the timeline", "చదువు వివరాలు", "पढ़ाई देखें"), href: "/identity#education" });
      return unknown ? { ...reply, found: false, text: L("That employer is not listed.", "ఆ సంస్థ వివరాలు లేవు.", "इस कंपनी का उल्लेख नहीं है।") + " " + reply.text } : reply;
    }
    case "who": return R(L(`${p.fullName} is a Computer Science student at ${cur?.institution ?? "Aditya University"}, a software developer and a photographer from ${p.location}. In his words: "${p.ambitions}"`, `${p.displayName} ${cur?.institution} లో కంప్యూటర్ సైన్స్ విద్యార్థి, సాఫ్ట్‌వేర్ డెవలపర్, ఫోటోగ్రాఫర్. ఆంధ్రప్రదేశ్‌కు చెందినవారు.`, `${p.displayName} ${cur?.institution} में कंप्यूटर साइंस के छात्र, सॉफ़्टवेयर डेवलपर और फ़ोटोग्राफ़र हैं। वे आंध्र प्रदेश से हैं।`), "about", { label: L("Open Identity", "పరిచయం", "परिचय"), href: "/identity" });
    case "education": return R(L(`Uday is studying ${cur?.degree} in ${cur?.field} at ${cur?.institution} (${cur?.period.toLowerCase()}). Before that he completed a ${past?.degree} in the same field at ${past?.institution}, ${past?.period}.`, `ఉదయ్ ఇప్పుడు ${cur?.institution} లో ${cur?.degree} (కంప్యూటర్ సైన్స్) రెండవ సంవత్సరం చదువుతున్నారు. అంతకు ముందు ${past?.institution} లో డిప్లొమా (${past?.period}) పూర్తి చేశారు.`, `उदय अभी ${cur?.institution} में ${cur?.degree} (कंप्यूटर साइंस) के दूसरे वर्ष में हैं। इससे पहले उन्होंने ${past?.institution} से डिप्लोमा (${past?.period}) पूरा किया।`), "education", { label: L("See the timeline", "చదువు వివరాలు", "पढ़ाई देखें"), href: "/identity#education" });
    case "skills": return R(L(c.skills.map((s) => `${s.name}: ${s.skills.join(", ")}`).join("\n"), `నైపుణ్యాలు: ${c.skills.flatMap((s) => s.skills).join(", ")}`, `कौशल: ${c.skills.flatMap((s) => s.skills).join(", ")}`), "skills", { label: L("See the evidence", "నైపుణ్యాలు", "कौशल देखें"), href: "/identity#skills" });
    case "projects": return R(L(`Projects\n${c.projects.map((x) => `${x.title}: ${x.status}`).join("\n")}`, `ప్రాజెక్టులు మరియు వాటి స్థితి:\n${c.projects.map((x) => `${x.title}: ${x.status}`).join("\n")}`, `प्रोजेक्ट और उनकी स्थिति:\n${c.projects.map((x) => `${x.title}: ${x.status}`).join("\n")}`), "projects", { label: L("Open Innovation", "ప్రాజెక్టులు చూడండి", "प्रोजेक्ट देखें"), href: "/innovation" });
    case "contact": return R(L(`Email him at ${p.email}, or use the form on the home page. He is open to internships.`, `${p.email} కు ఇమెయిల్ చేయండి, లేదా హోమ్ పేజీలోని ఫారమ్ వాడండి.`, `${p.email} पर ईमेल करें, या होम पेज का फ़ॉर्म भरें।`), "contact", { label: L("Open the contact form", "సంప్రదింపు ఫారమ్", "संपर्क फ़ॉर्म"), href: "/#contact" });
    case "certs": return R(`${L("Certificates:", "సర్టిఫికెట్లు:", "प्रमाणपत्र:")}\n${c.certificates.map((x) => `${x.title}, ${x.issuer}${x.date ? `, ${formatDate(x.date)}` : ""}`).join("\n")}`, "certs", { label: L("See the certificates", "సర్టిఫికెట్లు చూడండి", "प्रमाणपत्र देखें"), href: "/achievements" });
    case "photo": return R(L(`${p.photographyInterest.replace("I practise", "Uday practises").replace("I edit", "He edits")}${!c.photos.length ? " The gallery is empty until he publishes his own photographs." : c.photos.some((x) => x.sample) ? " The gallery is holding clearly labelled AI-generated samples until he uploads his own photographs." : ""}`, `ఫోటోగ్రఫీ ఉదయ్‌కు ఇష్టమైన కళ.${!c.photos.length ? " గ్యాలరీ ఇప్పుడు ఖాళీగా ఉంది; ఉదయ్ తన ఫోటోలను ప్రచురించినప్పుడు అవి ఇక్కడ కనిపిస్తాయి." : c.photos.some((x) => x.sample) ? " ప్రస్తుతం గ్యాలరీలో AI నమూనా చిత్రాలు ఉన్నాయి." : ""}`, `फ़ोटोग्राफ़ी उदय का शौक है।${!c.photos.length ? " गैलरी अभी खाली है; उदय की अपनी तस्वीरें प्रकाशित होने पर यहाँ दिखेंगी।" : c.photos.some((x) => x.sample) ? " अभी गैलरी में AI से बने नमूना चित्र हैं।" : ""}`), "photography", { label: L("Open the gallery", "గ్యాలరీ", "गैलरी"), href: "/perspective#gallery" });
    case "ambition": return R(L(`In his own words: "${p.ambitions}"`, "ఆలోచనను పూర్తి సాఫ్ట్‌వేర్‌గా మార్చగల డెవలపర్ కావడం ఉదయ్ లక్ష్యం.", "उदय का लक्ष्य ऐसा डेवलपर बनना है जो विचार को पूरे सॉफ़्टवेयर में बदल सके।"), "ambitions", { label: L("Open Identity", "పరిచయం", "परिचय"), href: "/identity" });
  }
  const hits = search(chunks, q, 3), top = hits[0], covered = top ? terms(q).filter((t) => top.why.includes(t)).length / Math.max(1, new Set(terms(q)).size) : 0;
  if (!top || covered < 0.34 || top.score < 2) return { text: L("I could not find that on this site, and I would rather say so than guess. Try asking about a project, his studies, his skills or a laboratory.", "ఆ సమాచారం ఈ సైట్‌లో దొరకలేదు. ప్రాజెక్టులు, చదువు లేదా నైపుణ్యాల గురించి అడగండి.", "यह जानकारी इस साइट पर नहीं मिली। प्रोजेक्ट, पढ़ाई या कौशल के बारे में पूछिए।"), sources: [], actions: [{ label: L("Ask Uday directly", "ఉదయ్‌ని అడగండి", "उदय से पूछें"), href: "/#contact" }], found: false };
  const use = hits.filter((h) => h.score > top.score * 0.6).slice(0, 2);
  return { text: `${L("", "ఈ సమాచారం ఆంగ్లంలో ఉంది:\n", "यह जानकारी अंग्रेज़ी में है:\n")}${use.map((h) => h.chunk.text.length > 420 ? h.chunk.text.slice(0, 420).replace(/\s\S*$/, "") + "…" : h.chunk.text).join("\n\n")}`, sources: use.map((h) => ({ title: h.chunk.title, href: h.chunk.href })), actions: [{ label: `Open ${top.chunk.title}`, href: top.chunk.href }], found: true };
}
