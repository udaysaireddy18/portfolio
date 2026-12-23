import { profile } from "@/config/portfolio";
import type { Locale } from "@/types/content";
import type { KnowledgeDoc } from "@/lib/ai/knowledge";

const OVERVIEW: Record<Locale, string> = {
  en: `${profile.fullName} is a Computer Science student at Aditya University, an aspiring software developer and a photographer from ${profile.location}. ${profile.intro} He is currently in his second year of B.Tech in Computer Science and Engineering.`,
  te: `మేడపతి ఉదయ్ సాయి రెడ్డి ఆదిత్య యూనివర్సిటీలో కంప్యూటర్ సైన్స్ విద్యార్థి, భవిష్యత్ సాఫ్ట్‌వేర్ డెవలపర్ మరియు ఫోటోగ్రాఫర్. ఆయన ఆంధ్రప్రదేశ్, భారతదేశంలో ఉన్నారు. ప్రస్తుతం B.Tech కంప్యూటర్ సైన్స్ రెండో సంవత్సరం చదువుతున్నారు. సాఫ్ట్‌వేర్ డెవలప్‌మెంట్, AI అప్లికేషన్లు మరియు ఫోటోగ్రఫీపై ఆయనకు ఆసక్తి ఉంది.`,
  hi: `मेडापाटी उदय साई रेड्डी आदित्य यूनिवर्सिटी में कंप्यूटर साइंस के छात्र, भावी सॉफ्टवेयर डेवलपर और फोटोग्राफर हैं। वे आंध्र प्रदेश, भारत में रहते हैं और वर्तमान में B.Tech कंप्यूटर साइंस के दूसरे वर्ष में हैं। उनकी रुचि सॉफ्टवेयर डेवलपमेंट, AI अनुप्रयोगों और फोटोग्राफी में है।`,
};

const NO_MATCH: Record<Locale, string> = {
  en: `I'm UDAY.AI, an AI assistant for this portfolio — currently running as a local retrieval guide with no language-model key configured. I don't have approved information about that yet, and I won't guess. Try asking about Uday's education, skills, projects, photography or contact details. You can also email him at ${profile.email}.`,
  te: `నేను UDAY.AI — ఈ పోర్ట్‌ఫోలియో కోసం AI సహాయకుడిని. ప్రస్తుతం ల్యాంగ్వేజ్ మోడల్ కీ లేకుండా స్థానిక శోధన సహాయకుడిగా పనిచేస్తున్నాను. దాని గురించి ఆమోదించబడిన సమాచారం నా వద్ద లేదు, కాబట్టి ఊహించను. ఉదయ్ విద్య, నైపుణ్యాలు, ప్రాజెక్టులు, ఫోటోగ్రఫీ లేదా సంప్రదింపు వివరాల గురించి అడగండి. లేదా ${profile.email} కు ఈమెయిల్ చేయండి.`,
  hi: `मैं UDAY.AI हूँ — इस पोर्टफोलियो के लिए एक AI सहायक। अभी बिना भाषा-मॉडल कुंजी के स्थानीय रिट्रीवल गाइड के रूप में चल रहा हूँ। मेरे पास इस बारे में स्वीकृत जानकारी नहीं है और मैं अनुमान नहीं लगाऊँगा। उदय की शिक्षा, कौशल, प्रोजेक्ट, फोटोग्राफी या संपर्क के बारे में पूछें, या ${profile.email} पर ईमेल करें।`,
};

const LOCAL_NOTE: Record<Locale, string> = {
  en: "",
  te: "\n\n(స్థానిక శోధన ఫలితం — మూల సమాచారం ఇంగ్లీషులో ఉంది.)\n",
  hi: "\n\n(स्थानीय रिट्रीवल परिणाम — मूल जानकारी अंग्रेज़ी में है।)\n",
};

function clip(text: string, max = 520): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastStop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return `${cut.slice(0, lastStop > 180 ? lastStop + 1 : max).trim()}…`;
}

/**
 * Deterministic, clearly-labelled local answer built only from retrieved docs.
 * No model is called; no text is invented.
 */
export function buildLocalAnswer(question: string, docs: KnowledgeDoc[], locale: Locale): string {
  if (docs.length === 0) return NO_MATCH[locale];
  const top = docs[0];
  const lead = LOCAL_NOTE[locale];

  const isWhoOrOverview =
    top.kind === "profile" ||
    /\b(who is|about (him|uday)|introduce|summary|summarize|recruiter|overview)\b/i.test(question);

  if (isWhoOrOverview && (top.kind === "profile" || locale !== "en")) {
    const extra = docs[1] && docs[1].kind !== "profile" ? ` ${clip(docs[1].text, 260)}` : "";
    return `${lead}${OVERVIEW[locale]}${locale === "en" ? extra : ""}`;
  }

  let answer = clip(top.text, 600);
  if (docs[1] && docs[1].id !== top.id) {
    answer += `\n\nRelated — ${docs[1].title}: ${clip(docs[1].text, 240)}`;
  }
  return `${lead}${answer}`;
}
