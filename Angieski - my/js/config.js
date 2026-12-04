export const APP_CONFIG = {
  projectName: 'Gemini Project Daniel',
  defaultModel: 'gemini-3.5-flash-lite',
  models: [
    { id: 'gemini-3.5-flash-lite', label: 'gemini-3.5-flash-lite (domyślny, najszybszy)' },
    { id: 'gemini-3.8-flash', label: 'gemini-3.8-flash (bogatsze korekty)' }
  ],
  levels: ['A2', 'B1', 'B2'],
  rates: [0.8, 1.0, 1.2],
  accents: ['en-US', 'en-GB']
};

export const PROFILES = [
  {
    id: 'daniel',
    name: 'Daniel',
    initial: 'D',
    defaultLevel: 'B1',
    gradient: 'linear-gradient(135deg, #38bdf8, #818cf8)'
  },
  {
    id: 'monika',
    name: 'Monika',
    initial: 'M',
    defaultLevel: 'B1',
    gradient: 'linear-gradient(135deg, #f472b6, #a855f7)'
  },
  {
    id: 'basia',
    name: 'Basia',
    initial: 'B',
    defaultLevel: 'A2',
    gradient: 'linear-gradient(135deg, #34d399, #0ea5e9)'
  }
];

export const FREE_TOPICS = [
  { id: 'daily', emoji: '☀️', label: 'Codzienność', prompt: 'Everyday life, routines, and how your day is going' },
  { id: 'travel', emoji: '✈️', label: 'Podróże', prompt: 'Travel experiences, dream destinations, and holiday stories' },
  { id: 'hobby', emoji: '🎸', label: 'Hobby i sport', prompt: 'Hobbies, free time, sports, and personal interests' },
  { id: 'work', emoji: '💼', label: 'Praca i biznes', prompt: 'Work life, projects, career goals, and workplace habits' },
  { id: 'movies', emoji: '🎬', label: 'Filmy i seriale', prompt: 'Movies, TV series, music, and books worth recommending' },
  { id: 'food', emoji: '🍕', label: 'Jedzenie i gotowanie', prompt: 'Favorite dishes, cooking at home, and restaurants' },
  { id: 'tech', emoji: '📱', label: 'Technologia', prompt: 'Technology, gadgets, AI, and how they change daily life' },
  { id: 'weekend', emoji: '🌲', label: 'Plany na weekend', prompt: 'Weekend plans, relaxing activities, and short trips' },
  { id: 'friends', emoji: '🤝', label: 'Rodzina i znajomi', prompt: 'Friends, family traditions, and social life' },
  { id: 'surprise', emoji: '🎲', label: 'Zaskocz mnie', prompt: 'Pick a fun, engaging, everyday surprise conversation topic' }
];

export const ROLEPLAY_SCENARIOS = [
  {
    id: 'airport',
    emoji: '🛫',
    title: 'Lotnisko',
    goalPl: 'Odprawa, nadanie bagażu i pytanie o bramkę.',
    aiRole: 'Airline check-in agent at an international airport',
    context: 'The user is checking in for a flight, choosing a seat, checking luggage, and asking about boarding gate and departure time.'
  },
  {
    id: 'hotel',
    emoji: '🏨',
    title: 'Hotel',
    goalPl: 'Meldunek, śniadanie i prośba o zmianę pokoju.',
    aiRole: 'Friendly hotel receptionist',
    context: 'The user is checking into a hotel, confirming reservation details, asking about breakfast/Wi-Fi, or requesting a quieter room.'
  },
  {
    id: 'restaurant',
    emoji: '🍽️',
    title: 'Restauracja',
    goalPl: 'Zamówienie dań, alergie i prośba o rachunek.',
    aiRole: 'Polite restaurant waiter/waitress',
    context: 'The user is dining at a restaurant, asking for recommendations, ordering food and drinks, mentioning dietary preferences, and paying.'
  },
  {
    id: 'doctor',
    emoji: '🩺',
    title: 'Lekarz',
    goalPl: 'Opisanie objawów i pytania o zalecenia.',
    aiRole: 'Caring general practitioner doctor at a clinic',
    context: 'The user visits a doctor abroad to describe mild symptoms (e.g., cold, sore throat, headache), answer questions, and understand treatment advice.'
  },
  {
    id: 'shopping',
    emoji: '🛍️',
    title: 'Zakupy',
    goalPl: 'Rozmiar, przymierzalnia, zniżka lub zwrot.',
    aiRole: 'Helpful clothing store sales assistant',
    context: 'The user is shopping for clothes or gifts, asking about sizes, colors, prices, trying items on, or exchanging an item.'
  },
  {
    id: 'car-rental',
    emoji: '🚗',
    title: 'Wynajem auta',
    goalPl: 'Odbiór samochodu, ubezpieczenie i zasady zwrotu.',
    aiRole: 'Car rental desk representative at the airport',
    context: 'The user is picking up a rental car, discussing car class, insurance coverage, fuel policy, GPS, and return time.'
  },
  {
    id: 'cafe',
    emoji: '☕',
    title: 'Kawiarnia',
    goalPl: 'Szybkie zamówienie kawy i przekąski na wynos.',
    aiRole: 'Cheerful barista in a busy London/New York coffee shop',
    context: 'The user orders specialty coffee (milk choice, size, hot/iced) and a pastry, either to stay or to go.'
  },
  {
    id: 'lost-luggage',
    emoji: '🧳',
    title: 'Zgubiony bagaż',
    goalPl: 'Zgłoszenie braku walizki i podanie adresu dostawy.',
    aiRole: 'Baggage claim desk officer at an airport',
    context: 'The user’s suitcase did not arrive on the carousel; they need to describe the bag, give hotel contact info, and ask about delivery.'
  },
  {
    id: 'directions',
    emoji: '🗺️',
    title: 'Pytanie o drogę',
    goalPl: 'Dojazd metrem, bilet i orientacja w mieście.',
    aiRole: 'Helpful local resident on a city street',
    context: 'The user asks how to reach a museum, train station, or landmark using public transport or walking.'
  },
  {
    id: 'pharmacy',
    emoji: '💊',
    title: 'Apteka',
    goalPl: 'Kupno leku bez recepty i dawkowanie.',
    aiRole: 'Knowledgeable pharmacist',
    context: 'The user needs over-the-counter medicine for a minor issue (allergy, sunburn, cough) and asks how often to take it.'
  },
  {
    id: 'mechanic',
    emoji: '🔧',
    title: 'Pomoc drogowa',
    goalPl: 'Opisanie usterki auta i ustalenie holowania.',
    aiRole: 'Roadside assistance / auto repair shop coordinator',
    context: 'The user has a flat tire or warning light on their rental car and calls for help explaining where they are and what happened.'
  },
  {
    id: 'job-interview',
    emoji: '👔',
    title: 'Rozmowa o pracę',
    goalPl: 'Przedstawienie doświadczenia i mocnych stron.',
    aiRole: 'Friendly HR interviewer',
    context: 'A realistic, supportive job interview where the user talks about their background, strengths, teamwork, and expectations.'
  },
  {
    id: 'conference',
    emoji: '🤝',
    title: 'Small talk w pracy',
    goalPl: 'Poznanie nowej osoby na konferencji lub evencie.',
    aiRole: 'Friendly international attendee at a conference coffee break',
    context: 'Casual professional networking: introducing yourself, talking about your city, job, and impressions of the event.'
  },
  {
    id: 'bank-call',
    emoji: '📞',
    title: 'Telefon do banku',
    goalPl: 'Odblokowanie karty płatniczej za granicą.',
    aiRole: 'Bank customer support agent on the phone',
    context: 'The user calls customer support because their card was declined while traveling abroad and wants to verify and unblock it.'
  }
];

export const LISTENING_PRESETS = [
  {
    id: 'airport-announcement',
    emoji: '📢',
    title: 'Komunikat na lotnisku / dworcu',
    descPl: 'Zmiana bramki, opóźnienie, numer peronu i godziny.',
    prompt: 'A realistic airport boarding or train station announcement with specific details (flight/train number, gate/platform change, time, reason).'
  },
  {
    id: 'voice-message',
    emoji: '📩',
    title: 'Wiadomość głosowa od znajomego',
    descPl: 'Plany na spotkanie, adres, co przynieść i godzina.',
    prompt: 'A casual voicemail or voice message from a friend about weekend plans, a dinner invitation, or changing meeting time and location.'
  },
  {
    id: 'travel-story',
    emoji: '🌍',
    title: 'Krótka historia z podróży',
    descPl: 'Ciekawa przygoda z wyjazdu z konkretnymi faktami.',
    prompt: 'A short, vivid personal story about a recent trip, including where the speaker went, something unexpected that happened, and how it ended.'
  },
  {
    id: 'work-update',
    emoji: '💼',
    title: 'Wiadomość z biura / pracy',
    descPl: 'Ustalenia spotkania, terminy i zadania.',
    prompt: 'A short spoken update from a colleague about a team meeting, deadline change, or client visit.'
  },
  {
    id: 'radio-news',
    emoji: '📻',
    title: 'Mini-wiadomość / Ciekawostka',
    descPl: 'Krótka informacja ze świata, pogoda lub wydarzenie.',
    prompt: 'A brief, engaging local radio news item or weather & weekend festival update with concrete facts.'
  },
  {
    id: 'daily-monologue',
    emoji: '☕',
    title: 'Codzienna sytuacja',
    descPl: 'Opowieść o zakupach, restauracji lub nowym hobby.',
    prompt: 'A natural everyday monologue about trying a new restaurant, starting a new hobby, or solving a small daily problem.'
  }
];
