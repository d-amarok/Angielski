/**
 * Gemini REST API Client (Interactions API v1)
 * IMPORTANT: Authenticates strictly via HTTP header (`x-goog-api-key`, same as @google/genai SDK).
 * Never appends `?key=` to any URL.
 */

const GEMINI_INTERACTIONS_ENDPOINT = 'https://generativelanguage.googleapis.com/v1/interactions';

function requireApiKey(apiKey) {
  const cleaned = String(apiKey || '').trim();
  if (!cleaned) {
    throw new Error('Brak klucza Gemini API. Wpisz klucz w zakładce Opcje.');
  }
  return cleaned;
}

function extractTextFromInteraction(payload) {
  if (!payload || typeof payload !== 'object') return '';

  if (typeof payload.output_text === 'string' && payload.output_text.trim()) {
    return payload.output_text.trim();
  }

  // Current v1 Interactions schema: `steps` array
  if (Array.isArray(payload.steps)) {
    const textParts = [];
    for (let i = payload.steps.length - 1; i >= 0; i -= 1) {
      const step = payload.steps[i];
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        const chunk = step.content
          .filter((c) => c?.type === 'text' && typeof c.text === 'string')
          .map((c) => c.text)
          .join('');
        if (chunk) {
          textParts.unshift(chunk);
        }
      } else if (textParts.length > 0) {
        break;
      }
    }
    if (textParts.length > 0) {
      return textParts.join('').trim();
    }
  }

  // Fallback for legacy outputs array if ever returned
  if (Array.isArray(payload.outputs)) {
    const lastText = payload.outputs
      .filter((o) => typeof o?.text === 'string')
      .map((o) => o.text)
      .join('');
    if (lastText.trim()) return lastText.trim();
  }

  return '';
}

function parseJsonSafe(rawText) {
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

async function callGeminiInteraction({ apiKey, model, systemInstruction, input, responseSchema, maxOutputTokens = 700 }) {
  const key = requireApiKey(apiKey);

  const body = {
    model: model || 'gemini-3.5-flash-lite',
    input,
    store: false,
    generation_config: {
      max_output_tokens: maxOutputTokens
    }
  };

  if (systemInstruction) {
    body.system_instruction = systemInstruction;
  }

  if (responseSchema) {
    body.response_format = {
      type: 'text',
      mime_type: 'application/json',
      schema: responseSchema
    };
  }

  const authHeaders = key.startsWith('ya29.')
    ? { 'Authorization': `Bearer ${key}` }
    : { 'x-goog-api-key': key };

  let response;
  try {
    response = await fetch(GEMINI_INTERACTIONS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders
      },
      body: JSON.stringify(body)
    });
  } catch (networkErr) {
    throw new Error(`Błąd połączenia sieciowego z Gemini API: ${networkErr?.message || 'sprawdź internet lub CORS.'}`);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const apiMsg = data?.error?.message || data?.message || `HTTP ${response.status}`;
    if (response.status === 401 || response.status === 403) {
      throw new Error(`Błąd autoryzacji (${response.status}): sprawdź klucz API (AQ...) w projekcie Gemini Project Daniel. Szczegóły: ${apiMsg}`);
    }
    if (response.status === 429) {
      throw new Error(`Przekroczono limit zapytań (429). Odczekaj chwilę i spróbuj ponownie. (${apiMsg})`);
    }
    throw new Error(`Błąd Gemini API (${response.status}): ${apiMsg}`);
  }

  const text = extractTextFromInteraction(data);
  if (!text) {
    throw new Error('Model zwrócił pustą odpowiedź. Spróbuj ponownie.');
  }
  return text;
}

export async function testGeminiConnection(apiKey, model) {
  const started = performance.now();
  const text = await callGeminiInteraction({
    apiKey,
    model,
    input: 'Reply with exactly: OK',
    maxOutputTokens: 24
  });
  const latencyMs = Math.round(performance.now() - started);
  return {
    ok: true,
    model,
    reply: text,
    latencyMs
  };
}

function getLevelGuidance(level) {
  if (level === 'A2') {
    return "CEFR A2 (elementary): short, simple everyday spoken sentences, natural contractions (I'm, don't, it's, didn't), and super common phrases real people actually say.";
  }
  if (level === 'B2') {
    return 'CEFR B2 (upper-intermediate): authentic colloquial spoken English like native speakers talking in real life — natural contractions, idioms, phrasal verbs, casual reactions (fair enough, no way, makes sense, I bet), and effortless flow.';
  }
  return 'CEFR B1 (intermediate): natural everyday spoken English with contractions, common phrasal verbs (hang out, figure out, grab a bite, end up), casual connectors (honestly, pretty much, actually, kind of), and relaxed phrasing.';
}

const START_CONVERSATION_SCHEMA = {
  type: 'object',
  properties: {
    replyEn: {
      type: 'string',
      description: 'Casual, natural everyday spoken opening in English (2-3 short sentences ending with an easy, human follow-up question; contractions, no stiff textbook or AI tone).'
    },
    listeningPassageEn: {
      type: 'string',
      description: 'Only for listening mode: a realistic 4-6 sentence everyday spoken passage (voicemail, casual story, or real-world announcement — natural spoken English, not textbook prose). Empty string for other modes.'
    },
    questionEn: {
      type: 'string',
      description: 'Only for listening mode: Question 1 of 3 checking comprehension of the passage, asked in natural spoken English. Empty string for other modes.'
    }
  },
  required: ['replyEn', 'listeningPassageEn', 'questionEn']
};

const TURN_EVAL_SCHEMA = {
  type: 'object',
  properties: {
    replyEn: {
      type: 'string',
      description: 'Natural everyday spoken English response (2-3 sentences), reacting like a real person and keeping the chat going with a casual follow-up question.'
    },
    isCorrect: {
      type: 'boolean',
      description: 'True if the user message sounds natural and grammatically fine in everyday spoken English (ignore missing punctuation/capitalization and accept casual spoken phrasing/contractions).'
    },
    praisePl: {
      type: 'string',
      description: 'Short warm praise in Polish (max 1 sentence) when isCorrect is true, else empty string.'
    },
    correctedEn: {
      type: 'string',
      description: 'Most natural everyday spoken English version of the user sentence — how a native speaker would actually say it out loud — when isCorrect is false, else empty string.'
    },
    explanationPl: {
      type: 'string',
      description: 'Short, friendly 1-2 sentence explanation in Polish explaining the mistake when isCorrect is false, else empty string.'
    },
    category: {
      type: 'string',
      enum: ['gramatyka', 'czas', 'słownictwo', 'przyimek', 'szyk', 'styl'],
      description: 'Short Polish category of the error.'
    },
    resolvedMistakeId: {
      type: ['string', 'null'],
      description: 'Only in mistakes review mode: the exact ID of a target mistake from the list if the user just used that structure/vocabulary correctly in their message; otherwise null.'
    },
    comprehensionOk: {
      type: ['boolean', 'null'],
      description: 'Only in listening mode: true if the user correctly answered the listening comprehension question based on the passage, false if misunderstood, null in other modes.'
    },
    comprehensionNotePl: {
      type: 'string',
      description: 'Only in listening mode: 1 short sentence in Polish confirming whether they understood the audio passage correctly. Empty string in other modes.'
    },
    listeningCompleted: {
      type: 'boolean',
      description: 'Only in listening mode: true if the user has just answered question 3 of 3 and the listening exercise is finished; false otherwise.'
    }
  },
  required: [
    'replyEn',
    'isCorrect',
    'praisePl',
    'correctedEn',
    'explanationPl',
    'category',
    'resolvedMistakeId',
    'comprehensionOk',
    'comprehensionNotePl',
    'listeningCompleted'
  ]
};

function buildModeSystemInstruction({ level, mode, meta, activeMistakes, listeningState }) {
  const levelGuide = getLevelGuidance(level);
  const baseRules = [
    'You have two jobs in every turn: (1) speak in replyEn as a real, down-to-earth native English speaker in everyday life, and (2) silently provide friendly Polish language feedback in the evaluation fields.',
    `Target learner level: ${levelGuide}`,
    "SPOKEN ENGLISH STYLE (CRITICAL): Use real, everyday colloquial spoken English — the way people actually talk in daily life, NOT idealized textbook English or robotic AI-teacher phrasing. Always use natural contractions (I'm, you're, didn't, won't, that's, what's, it's) and everyday spoken expressions (e.g., grab a coffee, hang out, pretty busy, sounds good, honestly, actually, kind of, by the way, how's it going).",
    'AVOID stiff, textbook, or overly cheerful AI clichés like "That sounds wonderful!", "What a great question!", "Certainly!", "Furthermore", "I would be delighted", or formal wording — unless a roleplay is explicitly professional (like a job interview or bank call), in which case sound naturally polite the way real people speak, still not textbook-stiff.',
    'Keep spoken English responses concise (2-3 sentences), natural for text-to-speech (no markdown, no asterisks, no bullet symbols, no emojis in English text).',
    'When evaluating the learner message: Remember the learner often uses browser speech-to-text, so IGNORE missing periods, commas, question marks, or capitalization. Accept natural casual spoken English (contractions, short replies like "Yeah, pretty much", informal phrasing) as CORRECT. Focus ONLY on real spoken English errors or awkward literal translations from Polish. When giving correctedEn, always offer how a real native speaker would naturally say it in everyday speech.',
    'All feedback explanations and praise MUST be in clear, friendly Polish.'
  ];

  if (mode === 'free') {
    baseRules.push(
      `MODE: Free conversation.`,
      `Topic: "${meta.topicPrompt || meta.title}".`,
      'Talk like a friendly, relaxed native-speaking acquaintance or friend chatting over coffee. React genuinely, share brief relatable thoughts, and ask casual follow-up questions.'
    );
  } else if (mode === 'roleplay') {
    baseRules.push(
      `MODE: Situational Roleplay.`,
      `Your role: ${meta.aiRole || 'Realistic conversation partner in this situation'}.`,
      `Scenario context: ${meta.scenarioContext || meta.title}.`,
      'Stay fully in character in replyEn using realistic everyday spoken English that fits the real-life situation, while still providing Polish language coaching in the feedback fields.'
    );
  } else if (mode === 'mistakes') {
    const listText = (activeMistakes || [])
      .slice(0, 6)
      .map(
        (m) =>
          `- ID="${m.id}" | Earlier mistake: "${m.original}" -> Target correct form: "${m.corrected}" (${m.explanationPl})`
      )
      .join('\n');

    baseRules.push(
      'MODE: Personalized Mistake Review Dialogue.',
      'Target mistakes from the learner’s Mistake Bank:',
      listText || '(No mistakes provided)',
      'Steer a relaxed, everyday spoken conversation (WITHOUT reading the mistake list aloud or telling them which error is tested) so the learner is naturally prompted to use those target words or grammatical structures in fresh sentences.',
      'If the learner successfully uses the structure/vocabulary of one of the target mistakes correctly, set resolvedMistakeId to that exact ID!'
    );
  } else if (mode === 'listening') {
    baseRules.push(
      'MODE: Listening Comprehension Training.',
      `Audio theme: "${meta.listeningPrompt || meta.title}".`,
      'You first produce a realistic everyday spoken English passage (4-6 sentences with concrete details like times, places, reasons, or numbers — sounding like real speech, not a textbook essay) plus Question 1 of 3.',
      'On each learner answer: evaluate BOTH their comprehension of the passage (comprehensionOk + comprehensionNotePl in Polish) AND their English sentence quality (isCorrect / correctedEn / explanationPl).',
      'Ask 3 comprehension questions total (one at a time) in natural spoken English. After evaluating answer 1 -> ask question 2 in replyEn. After evaluating answer 2 -> ask question 3 in replyEn. After evaluating answer 3 -> give a short casual wrap-up in replyEn and set listeningCompleted=true.'
    );
    if (listeningState?.passage) {
      baseRules.push(
        `CURRENT LISTENING PASSAGE:\n"""${listeningState.passage}"""`,
        `Questions asked so far: ${listeningState.questionNumber || 1} of 3.`
      );
    }
  }

  return baseRules.join('\n');
}

export async function generateSessionOpener({ apiKey, model, level, mode, meta, activeMistakes }) {
  const systemInstruction = buildModeSystemInstruction({ level, mode, meta, activeMistakes });

  let prompt = '';
  if (mode === 'listening') {
    prompt = `Create a fresh, realistic everyday spoken English listening passage (${level} level, 4-6 sentences with 3-4 clear factual details, natural spoken cadence and contractions) about: "${meta.listeningPrompt || meta.title}". Put the passage in listeningPassageEn, put Question 1 of 3 in questionEn, and put a very short casual intro in replyEn (e.g. "Have a listen, then tell me what you caught."). No markdown or emojis in English fields.`;
  } else if (mode === 'roleplay') {
    prompt = `Start the roleplay in character as ${meta.aiRole || 'the other person'} for the scenario: "${meta.scenarioContext || meta.title}". Open with natural, real-life spoken English the way someone actually starts this interaction. Set listeningPassageEn and questionEn to empty strings.`;
  } else if (mode === 'mistakes') {
    prompt = `Start a casual, everyday spoken English chat designed to gently elicit one of the target structures from the learner's Mistake Bank (without sounding like a teacher or mentioning a test). Set listeningPassageEn and questionEn to empty strings.`;
  } else {
    prompt = `Start a casual, everyday spoken English chat on the topic: "${meta.topicPrompt || meta.title}". Open like a real person (short greeting + relaxed, relatable opening question at ${level} level, no textbook phrasing). Set listeningPassageEn and questionEn to empty strings.`;
  }

  const raw = await callGeminiInteraction({
    apiKey,
    model,
    systemInstruction,
    input: prompt,
    responseSchema: START_CONVERSATION_SCHEMA,
    maxOutputTokens: 500
  });

  return parseJsonSafe(raw);
}

export async function sendConversationTurn({
  apiKey,
  model,
  level,
  mode,
  meta,
  history,
  userMessage,
  activeMistakes,
  listeningState
}) {
  const systemInstruction = buildModeSystemInstruction({
    level,
    mode,
    meta,
    activeMistakes,
    listeningState
  });

  const recentHistory = (history || [])
    .slice(-12)
    .map((msg) => `${msg.role === 'user' ? 'User' : 'Partner'}: ${msg.text}`)
    .join('\n');

  const input = [
    recentHistory ? `[CONVERSATION SO FAR]\n${recentHistory}\n` : '',
    `[LATEST LEARNER MESSAGE TO EVALUATE AND RESPOND TO]\n${userMessage}`
  ]
    .filter(Boolean)
    .join('\n');

  const raw = await callGeminiInteraction({
    apiKey,
    model,
    systemInstruction,
    input,
    responseSchema: TURN_EVAL_SCHEMA,
    maxOutputTokens: 700
  });

  return parseJsonSafe(raw);
}
