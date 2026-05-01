import {
  COLLECTIVE_MISSIONS,
  QUIZ_PASSING_SCORE,
  TOTAL_WEEKS,
  TRACK_ORDER,
  TRACKS,
  WEEK_PREVIEWS,
  getTrackWeek,
  getTrackWeeks,
} from "./data.js?v=20260428-03";
import { mode, supabase } from "./supabase.js";
import {
  DEFAULT_AVATARS,
  PARTICIPANT_PRESETS,
  SEEDED_PARTICIPANTS,
  XP_TITLES,
} from "./seeds.js?v=20260428-02";
import { PLANO_JORNADA } from "./data/planoJornada.js?v=20260427-04";

const LS_USERS = "arena_users_v1";
const LS_SESSION = "arena_session_v1";
const LS_PROGRESS_PREFIX = "arena_progress_v2_";
const LS_FLAGS_PREFIX = "arena_flags_v2_";
const LS_FEEDBACK = "arena_feedback_v2";
const LS_REAL_MISSIONS = "arena_real_missions_v1";
const LS_WEEK_INTRO_PREFIX = "arena_week_intro_seen_v1_";
const PILOT_PROGRESS_RESET_AT = "2026-04-28T00:00:00-03:00";
const PILOT_PLAYER_IDS = new Set(["seed-andre", "seed-enzo", "seed-leticia", "seed-eliz", "seed-luca"]);
const MISSION_REWARD_XP = 20;
const LONG_BOARD_LABEL_LENGTH = 8;
const WEEK_CEREMONY_FALLBACK_QUOTE = "Semana concluída.";
const PARTICIPANT_CARD_META = {
  "seed-mentor": { age: 51, symbol: "&#127959;", badge: "Mentor" },
  "seed-andre": { age: 51, symbol: "&#129517;", badge: "Visitante da Arena" },
  "seed-enzo": { age: 28, symbol: "&#127793;", badge: "Arrematante Novato" },
  "seed-leticia": { age: 22, symbol: "&#128293;", badge: "Arrematante Novato" },
  "seed-eliz": { age: 50, symbol: "&#127974;", badge: "Analista de Leilões" },
  "seed-luca": { age: 16, symbol: "\uD83C\uDF19", badge: "Visitante da Arena" },
};

const TASK_META = {
  studyDone: { label: "Estudo concluido", xp: 15, dateField: "studyAt", type: "estudo" },
  practiceDone: { label: "Pratica aplicada", xp: 20, dateField: "practiceAt", type: "pratica" },
  consolidationDone: {
    label: "Conhecimento consolidado",
    xp: 25,
    dateField: "consolidationAt",
    type: "consolidado",
  },
};

const MENTOR_FEEDBACK_XP = 5;
const MENTOR_FEEDBACK_FLASH_MS = 2000;
const REAL_MISSION_WEEK = 1;
const REAL_MISSION_STEP = "case";
const REAL_MISSION_CASES = {
  leilao: {
    title: "Leilão Real S1 - Diagnóstico inicial",
    source: "Mega Leilões",
    url: "https://www.megaleiloes.com.br/imoveis/apartamentos/ba/camacari/apartamento-43-m2-ponto-certo-camacari-ba-x123802",
    summary:
      "Apartamento real em leilao extrajudicial para treinar modalidade, edital, matricula, risco e decisao preliminar.",
    warning: "Nao e recomendacao de compra. A missao e aprender a ler a oportunidade.",
    fields: [
      { id: "modalidade", label: "Qual e a modalidade?", placeholder: "Judicial, extrajudicial, venda direta..." },
      { id: "documentos", label: "Onde aparecem edital e matricula?", placeholder: "Descreva onde voce encontrou ou se nao achou." },
      { id: "risco", label: "Qual risco apareceu primeiro?", placeholder: "Ocupacao, pagamento, debitos, prazo, informacao ausente..." },
      { id: "faltantes", label: "O que ainda falta verificar?", placeholder: "Liste as proximas perguntas antes de seguir." },
      { id: "decisao", label: "Decisao preliminar", placeholder: "Seguir para diligencia, pausar ou descartar. Explique em poucas linhas." },
    ],
  },
  house_flipping: {
    title: "House Flipping Real S1 - Barato serve para flip?",
    source: "QuintoAndar",
    url: "https://www.quintoandar.com.br/imovel/894724746/comprar/apartamento-2-quartos-vila-dos-andradas-sao-paulo",
    summary:
      "Apartamento de valor inicial menor para treinar publico comprador, reforma, condominio, vaga, liquidez e decisao preliminar.",
    warning: "Nao e recomendacao de compra. A missao e treinar olhar de investidor.",
    fields: [
      { id: "publico", label: "Qual seria o publico comprador?", placeholder: "Ex.: casal, investidor, primeira moradia, aluguel..." },
      { id: "reforma", label: "O que precisaria reformar ou melhorar?", placeholder: "Ambientes, acabamento, layout, pintura, cozinha..." },
      { id: "limitadores", label: "Quais limitadores pesam na revenda?", placeholder: "Tamanho, vaga, condominio, localizacao, liquidez..." },
      { id: "faltantes", label: "O que falta antes de calcular lucro?", placeholder: "Comparaveis, custo de obra, prazo de venda, VGV..." },
      { id: "decisao", label: "Decisao preliminar", placeholder: "Seguir, pausar ou descartar. Justifique em poucas linhas." },
    ],
  },
};
const MENTOR_FOCUS_LABELS = {
  em_dia: "Em dia",
  pratica_pendente: "Prática pendente",
  refazer_quiz: "Refazer quiz",
  recuperar_atraso: "Recuperar atraso",
};
const MENTOR_DEMO_STATS = {
  André: {
    xp: 0,
    progress: 0,
    quiz: 0,
    practiceDone: false,
    challengeDone: false,
    activeThisWeek: true,
    focus: "pratica_pendente",
  },
  Enzo: {
    xp: 797,
    progress: 68,
    quiz: 75,
    practiceDone: false,
    challengeDone: false,
    activeThisWeek: true,
    focus: "pratica_pendente",
  },
  Leticia: {
    xp: 1244,
    progress: 82,
    quiz: 92,
    practiceDone: true,
    challengeDone: true,
    activeThisWeek: true,
    focus: "em_dia",
  },
  Eliz: {
    xp: 543,
    progress: 38,
    quiz: 45,
    practiceDone: true,
    challengeDone: false,
    activeThisWeek: true,
    focus: "recuperar_atraso",
  },
  Luca: {
    xp: 428,
    progress: 55,
    quiz: 68,
    practiceDone: true,
    challengeDone: false,
    activeThisWeek: true,
    focus: "refazer_quiz",
  },
};
const MENTOR_STUDENT_ORDER = ["seed-andre", "seed-enzo", "seed-leticia", "seed-eliz", "seed-luca"];

const BOARD_STEP_META = [
  { id: "start", number: 1, label: "Partida", kicker: "Entrada na trilha" },
  { id: "objective", number: 2, label: "Objetivo", kicker: "O que precisa dominar" },
  { id: "lesson", number: 3, label: "Aula", kicker: "Visao guiada da semana" },
  { id: "materials", number: 4, label: "Fichas", kicker: "Leitura guiada" },
  { id: "case", number: 5, label: "Caso real", kicker: "Aplicacao da semana" },
  { id: "study", number: 6, label: "Estudo", kicker: "+15 XP" },
  { id: "practice", number: 7, label: "Pratica", kicker: "+20 XP" },
  { id: "quiz", number: 8, label: "Quiz", kicker: "Prova de absorcao" },
  { id: "consolidation", number: 9, label: "Consolidar", kicker: "+25 XP" },
  { id: "unlock", number: 10, label: "Desbloqueio", kicker: "Fechar a semana" },
];

const PLACEHOLDER_LESSON_VIDEO = {
  title: "PLACEHOLDER - video da aula",
  kind: "Video PLACEHOLDER",
  description: "Video temporario autorizado pelo handoff ate a aula oficial desta casa ser configurada.",
  href: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  actionLabel: "Assistir video",
  newTab: false,
  previewType: "youtube",
  youtubeId: "dQw4w9WgXcQ",
  source: "PLACEHOLDER",
  previewSummary: [
    "Substituir pelo video oficial da semana quando a curadoria estiver fechada.",
    "Mantem a casa 03 funcionando como aula embedada dentro da app.",
  ],
};

const PLACEHOLDER_PDF_RESOURCE = {
  title: "PLACEHOLDER - PDF da casa 04",
  kind: "PDF PLACEHOLDER",
  description: "PDF temporario autorizado pelo handoff. O viewer fica em branco ate receber a URL real.",
  href: "about:blank",
  actionLabel: "Visualizar PDF",
  newTab: false,
  previewType: "pdf",
  source: "PLACEHOLDER",
  previewSummary: [
    "Substituir pela URL real do PDF da semana.",
    "Mantem a casa 04 validando abertura interna sem download obrigatorio.",
  ],
};

const BADGE_DEFS = [
  {
    id: "first_win",
    name: "Primeira Vitoria",
    description: "Concluir ao menos uma semana completa nas duas trilhas.",
  },
  {
    id: "streak_3",
    name: "Streak 3x",
    description: "Manter 3 semanas consecutivas completas.",
  },
  {
    id: "guardiao_dos_editais",
    name: "Guardiao dos Editais",
    description: "Fechar as semanas 1 a 4 da jornada.",
  },
  {
    id: "orcamento_de_arrematacao",
    name: "Orcamento de Arrematacao",
    description: "Badge especial de Leticia ao concluir o modulo financeiro.",
  },
  {
    id: "primeiros_1000_dias",
    name: "Primeiros 1000 dias",
    description: "Badge especial de Luca ao manter streak de 4 semanas.",
  },
  {
    id: "lenda_da_arena",
    name: "Lenda da Arena",
    description: "Atingir 80% nas duas trilhas e media de quiz >= 85.",
  },
];

const state = {
  authMode: "login",
  user: null,
  profile: null,
  progress: {},
  flags: {},
  feedbackStore: {},
  realMissionStore: {},
  currentRow: null,
  mentorRows: [],
  leaderboard: [],
  collectiveMap: {},
  classWeek: 1,
  selectedWeek: null,
  selectedBoardTrack: null,
  selectedBoardStep: null,
  boardPanelOpen: false,
  quizContext: null,
  inlineQuizStatus: null,
  resourceContext: null,
  modalResourceContext: null,
  resourceHintIndex: null,
  weekCeremony: null,
  weekIntroOpen: false,
  selectedRosterParticipant: null,
  feedbackSaveFlash: null,
};

let feedbackFlashTimer = null;

const els = {
  modeChip: document.getElementById("modeChip"),
  topbarAuth: document.getElementById("topbarAuth"),
  topbarUser: document.getElementById("topbarUser"),
  topbarAvatar: document.getElementById("topbarAvatar"),
  topbarName: document.getElementById("topbarName"),
  topbarSubtitle: document.getElementById("topbarSubtitle"),
  topbarWeekSubtitle: document.getElementById("topbarWeekSubtitle"),
  topbarXp: document.getElementById("topbarXp"),
  topbarStreak: document.getElementById("topbarStreak"),
  authView: document.getElementById("authView"),
  appView: document.getElementById("appView"),
  pilotRoster: document.getElementById("pilotRoster"),
  authEyebrow: document.getElementById("authEyebrow"),
  authHeading: document.getElementById("authHeading"),
  authDescription: document.getElementById("authDescription"),
  enterArenaBtn: document.getElementById("enterArenaBtn"),
  authForm: document.getElementById("authForm"),
  authTitle: document.getElementById("authTitle"),
  nameInput: document.getElementById("nameInput"),
  emailInput: document.getElementById("emailInput"),
  passwordInput: document.getElementById("passwordInput"),
  authSubmitBtn: document.getElementById("authSubmitBtn"),
  switchAuthBtn: document.getElementById("switchAuthBtn"),
  authFeedback: document.getElementById("authFeedback"),
  logoutBtn: document.getElementById("logoutBtn"),
  personaCard: document.getElementById("personaCard"),
  missionCard: document.getElementById("missionCard"),
  journeyMap: document.getElementById("journeyMap"),
  weekDetailCard: document.getElementById("weekDetailCard"),
  mentorFeedbackCard: document.getElementById("mentorFeedbackCard"),
  journeyRoadmapCard: document.getElementById("journeyRoadmapCard"),
  leaderboardList: document.getElementById("leaderboardList"),
  refreshLeaderboardBtn: document.getElementById("refreshLeaderboardBtn"),
  badgeList: document.getElementById("badgeList"),
  mentorPanel: document.getElementById("mentorPanel"),
  mentorSummary: document.getElementById("mentorSummary"),
  mentorTable: document.getElementById("mentorTable"),
  quizModal: document.getElementById("quizModal"),
  quizForm: document.getElementById("quizForm"),
  quizTitle: document.getElementById("quizTitle"),
  quizQuestions: document.getElementById("quizQuestions"),
  quizFeedback: document.getElementById("quizFeedback"),
  closeQuizBtn: document.getElementById("closeQuizBtn"),
  resourceModal: document.getElementById("resourceModal"),
  resourceTitle: document.getElementById("resourceTitle"),
  resourceBody: document.getElementById("resourceBody"),
  resourceMeta: document.getElementById("resourceMeta"),
  resourceOriginLink: document.getElementById("resourceOriginLink"),
  closeResourceBtn: document.getElementById("closeResourceBtn"),
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function hash(input) {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h << 5) - h + input.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function pickAvatar(seed) {
  return DEFAULT_AVATARS[hash(seed || "avatar") % DEFAULT_AVATARS.length];
}

function createFallbackProfile(row) {
  return {
    id: row.id,
    display_name: row.display_name || row.email?.split("@")[0] || "Participante",
    email: row.email || "",
    role: row.role || "player",
    archetypeName: "Explorador da Arena",
    symbol: "MAPA",
    motto: '"A jornada melhora quando o metodo aparece."',
    power: "Sem bonus especial ainda.",
    weakness: "Precisa consolidar rotina e criterio de decisao.",
    colors: {
      primary: "#EF9F27",
      background: "#FAEEDA",
      text: "#633806",
    },
    stats: {
      curiosidade: 72,
      consistencia: 60,
      pratica: 48,
      rigor: 54,
      leitura_de_risco: 50,
    },
    avatar_path: row.avatar_path || pickAvatar(row.id || row.email || "fallback"),
  };
}

function getPresetByName(name) {
  return PARTICIPANT_PRESETS[name] ?? null;
}

function normalizeProfile(row) {
  const fallback = createFallbackProfile(row);
  const preset = getPresetByName(row.display_name);
  const merged = {
    ...fallback,
    ...(preset || {}),
    ...row,
  };

  return {
    id: merged.id,
    email: merged.email,
    display_name: merged.display_name,
    role: merged.role || "player",
    isMentor: (merged.role || "player") === "mentor",
    journey_start_date: merged.journey_start_date || new Date().toISOString().slice(0, 10),
    xp: merged.xp || 0,
    avatar_path: merged.avatar_path || fallback.avatar_path,
    archetypeName: merged.archetypeName || fallback.archetypeName,
    symbol: merged.symbol || fallback.symbol,
    motto: merged.motto || fallback.motto,
    power: merged.power || fallback.power,
    weakness: merged.weakness || fallback.weakness,
    colors: merged.colors || fallback.colors,
    stats: merged.stats || fallback.stats,
  };
}

function progressKey(track, week) {
  return `${track}:${week}`;
}

function defaultProgress() {
  return {
    contentDone: false,
    studyDone: false,
    practiceDone: false,
    consolidationDone: false,
    quizScore: 0,
    contentAt: null,
    studyAt: null,
    practiceAt: null,
    consolidationAt: null,
    quizAt: null,
    updatedAt: new Date().toISOString(),
  };
}

function normalizeProgressItem(progressItem = {}) {
  const normalized = {
    ...defaultProgress(),
    ...(progressItem || {}),
  };

  if (normalized.studyDone && !normalized.contentDone) {
    normalized.contentDone = true;
    normalized.contentAt =
      normalized.contentAt || normalized.studyAt || normalized.updatedAt || new Date().toISOString();
  }

  return normalized;
}

function isLegacyPilotTimestamp(userId, updatedAtValue) {
  if (!PILOT_PLAYER_IDS.has(userId)) return false;
  if (!updatedAtValue) return false;

  const updatedAt = Date.parse(updatedAtValue);
  const resetAt = Date.parse(PILOT_PROGRESS_RESET_AT);
  if (Number.isNaN(updatedAt) || Number.isNaN(resetAt)) return false;

  const updatedDate = new Date(updatedAt);
  const looksLikeDemoSeed =
    updatedDate.getUTCMinutes() === 0 &&
    updatedDate.getUTCSeconds() === 0 &&
    updatedDate.getUTCMilliseconds() === 0 &&
    [14, 15, 16].includes(updatedDate.getUTCHours());

  return updatedAt < resetAt || looksLikeDemoSeed;
}

function isLegacyPilotProgress(entry) {
  return isLegacyPilotTimestamp(entry?.user_id, entry?.updated_at);
}

function isLegacyPilotFeedback(entry) {
  return isLegacyPilotTimestamp(entry?.user_id, entry?.updated_at);
}

function defaultFlagsForProfile(profile) {
  if (profile.display_name === "Enzo") return { budgetChallengeDone: false };
  if (profile.display_name === "Leticia") return { financialModuleDone: false };
  if (profile.display_name === "Luca") return { realEstateVisitDone: false };
  return {};
}

function mergeFlags(profile, rawFlags) {
  return {
    ...defaultFlagsForProfile(profile),
    ...(rawFlags || {}),
  };
}

function getProgressItem(progressMap, track, week) {
  return normalizeProgressItem(progressMap[progressKey(track, week)] ?? {});
}

function ensureAllWeeks(progressMap) {
  TRACK_ORDER.forEach((track) => {
    getTrackWeeks(track).forEach((item) => {
      const key = progressKey(track, item.week);
      if (!progressMap[key]) {
        progressMap[key] = defaultProgress();
      } else {
        progressMap[key] = normalizeProgressItem(progressMap[key]);
      }
    });
  });
}

function readLocalUsers() {
  return JSON.parse(localStorage.getItem(LS_USERS) || "[]");
}

function writeLocalUsers(users) {
  localStorage.setItem(LS_USERS, JSON.stringify(users));
}

function readLocalProgress(userId) {
  return JSON.parse(localStorage.getItem(`${LS_PROGRESS_PREFIX}${userId}`) || "{}");
}

function writeLocalProgress(userId, progress) {
  localStorage.setItem(`${LS_PROGRESS_PREFIX}${userId}`, JSON.stringify(progress));
}

function readLocalFlags(userId) {
  return JSON.parse(localStorage.getItem(`${LS_FLAGS_PREFIX}${userId}`) || "{}");
}

function writeLocalFlags(userId, flags) {
  localStorage.setItem(`${LS_FLAGS_PREFIX}${userId}`, JSON.stringify(flags));
}

function readFeedbackStore() {
  if (mode === "supabase") return state.feedbackStore || {};
  return JSON.parse(localStorage.getItem(LS_FEEDBACK) || "{}");
}

function writeFeedbackStore(store) {
  if (mode === "supabase") {
    state.feedbackStore = store;
    return;
  }
  localStorage.setItem(LS_FEEDBACK, JSON.stringify(store));
}

function readRealMissionStore() {
  if (mode === "supabase") return state.realMissionStore || {};
  return JSON.parse(localStorage.getItem(LS_REAL_MISSIONS) || "{}");
}

function writeRealMissionStore(store) {
  if (mode === "supabase") {
    state.realMissionStore = store;
    return;
  }
  localStorage.setItem(LS_REAL_MISSIONS, JSON.stringify(store));
}

function feedbackKey(userId, week) {
  return `${userId}:${week}`;
}

function realMissionKey(userId, track, week = REAL_MISSION_WEEK) {
  return `${userId}:${track}:${week}`;
}

function getFeedbackEntry(userId, week) {
  const store = readFeedbackStore();
  return store[feedbackKey(userId, week)] ?? null;
}

function getRealMissionEntry(userId, track, week = REAL_MISSION_WEEK) {
  const store = readRealMissionStore();
  return store[realMissionKey(userId, track, week)] ?? null;
}

function normalizeRealMissionAnswers(caseConfig, rawAnswers = {}) {
  return caseConfig.fields.reduce((answers, field) => {
    answers[field.id] = String(rawAnswers[field.id] || "").trim();
    return answers;
  }, {});
}

function countAnsweredRealMissionFields(caseConfig, answers = {}) {
  return caseConfig.fields.filter((field) => String(answers[field.id] || "").trim()).length;
}

async function saveFeedbackEntry(userId, week, text) {
  const store = readFeedbackStore();
  const key = feedbackKey(userId, week);
  const trimmed = text.trim();

  if (mode === "supabase") {
    if (!trimmed) {
      const { error } = await supabase
        .from("mentor_feedbacks")
        .delete()
        .eq("user_id", userId)
        .eq("week", week);
      if (error) throw error;
      delete store[key];
    } else {
      const entry = {
        user_id: userId,
        week,
        text: trimmed,
        updated_at: new Date().toISOString(),
      };
      const { error } = await supabase.from("mentor_feedbacks").upsert(entry, {
        onConflict: "user_id,week",
      });
      if (error) throw error;
      store[key] = {
        text: trimmed,
        updatedAt: entry.updated_at,
      };
    }
    writeFeedbackStore(store);
    return;
  }

  if (!trimmed) {
    delete store[key];
  } else {
    store[key] = {
      text: trimmed,
      updatedAt: new Date().toISOString(),
    };
  }
  writeFeedbackStore(store);
}

async function saveRealMissionEntry(userId, track, week, answers) {
  const caseConfig = REAL_MISSION_CASES[track];
  if (!caseConfig) throw new Error("Missao real nao configurada para esta trilha.");

  const normalizedWeek = Number(week);
  const normalizedAnswers = normalizeRealMissionAnswers(caseConfig, answers);
  const answeredCount = countAnsweredRealMissionFields(caseConfig, normalizedAnswers);
  if (answeredCount < caseConfig.fields.length) {
    throw new Error("Preencha todos os campos da Missao Real antes de enviar.");
  }

  const store = readRealMissionStore();
  const key = realMissionKey(userId, track, normalizedWeek);
  const updatedAt = new Date().toISOString();
  const entry = {
    userId,
    track,
    week: normalizedWeek,
    answers: normalizedAnswers,
    status: "submitted",
    updatedAt,
  };

  if (mode === "supabase") {
    const { error } = await supabase.from("real_mission_submissions").upsert(
      {
        user_id: userId,
        track,
        week: normalizedWeek,
        answers: normalizedAnswers,
        status: "submitted",
        updated_at: updatedAt,
      },
      { onConflict: "user_id,track,week" },
    );
    if (error) throw error;
  }

  store[key] = entry;
  writeRealMissionStore(store);
  return entry;
}

function persistLocalSession(userId) {
  localStorage.setItem(LS_SESSION, userId);
}

function clearLocalSession() {
  localStorage.removeItem(LS_SESSION);
}

function normalizeAuthHint(value) {
  return (value || "").trim().toLowerCase();
}

function findLocalUserByHint(hint) {
  const normalizedHint = normalizeAuthHint(hint);
  if (!normalizedHint) return null;

  return (
    readLocalUsers().find((user) => {
      const email = normalizeAuthHint(user.email);
      const name = normalizeAuthHint(user.display_name);
      const localPart = email.includes("@") ? email.split("@")[0] : email;

      return (
        normalizedHint === user.id ||
        normalizedHint === email ||
        normalizedHint === name ||
        normalizedHint === localPart
      );
    }) || null
  );
}

function participantMatchesHint(participant, hint) {
  const normalizedHint = normalizeAuthHint(hint);
  const email = normalizeAuthHint(participant.email);
  const name = normalizeAuthHint(participant.display_name);
  const localPart = email.includes("@") ? email.split("@")[0] : email;

  return (
    normalizedHint === participant.id ||
    normalizedHint === email ||
    normalizedHint === name ||
    normalizedHint === localPart
  );
}

function findSeededParticipantByHint(hint) {
  const normalizedHint = normalizeAuthHint(hint);
  if (!normalizedHint) return null;
  return SEEDED_PARTICIPANTS.find((participant) => participantMatchesHint(participant, normalizedHint)) || null;
}

function readDevAutoLoginHint() {
  const params = new URLSearchParams(window.location.search);
  return params.get("autologin") || params.get("devUser") || "";
}

function clearDevAutoLoginHint() {
  const url = new URL(window.location.href);
  url.searchParams.delete("autologin");
  url.searchParams.delete("devUser");
  window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`);
}

function readViewSelectionHint() {
  const params = new URLSearchParams(window.location.search);
  const rawWeek = Number(params.get("week") || 0);
  const rawTrack = params.get("track") || "";
  const rawStep = params.get("step") || "";
  const rawResource = Number(params.get("resource") || -1);

  return {
    week: rawWeek >= 1 && rawWeek <= TOTAL_WEEKS ? rawWeek : null,
    track: TRACK_ORDER.includes(rawTrack) ? rawTrack : null,
    step: BOARD_STEP_META.some((item) => item.id === rawStep) ? rawStep : null,
    resource: rawResource >= 0 ? rawResource : null,
  };
}

function applyViewSelectionHint() {
  const hint = readViewSelectionHint();
  if (hint.week) state.selectedWeek = hint.week;
  if (hint.track) state.selectedBoardTrack = hint.track;
  if (hint.step) {
    state.selectedBoardStep = hint.step;
    state.boardPanelOpen = true;
  }
  if (hint.resource !== null) state.resourceHintIndex = hint.resource;
}

function stampFromJourney(startDate, week, dayOffset, hour) {
  const date = new Date(`${startDate}T08:00:00`);
  date.setDate(date.getDate() + (week - 1) * 7 + dayOffset);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

function buildSeedProgress(seed) {
  const progress = {};

  if (seed.seedPlan.startFresh) {
    TRACK_ORDER.forEach((track) => {
      for (let week = 1; week <= TOTAL_WEEKS; week += 1) {
        progress[progressKey(track, week)] = defaultProgress();
      }
    });
    return progress;
  }

  TRACK_ORDER.forEach((track, trackIndex) => {
    const doneWeeks = track === "leilao" ? seed.seedPlan.leilaoWeeks : seed.seedPlan.flipWeeks;
    const quizBase = track === "leilao" ? seed.seedPlan.quizBase : seed.seedPlan.quizBase - 4;

    for (let week = 1; week <= TOTAL_WEEKS; week += 1) {
      const key = progressKey(track, week);
      if (week <= doneWeeks) {
        const score = clamp(quizBase - ((week + trackIndex) % 4) * 4, 64, 98);
        progress[key] = {
          contentDone: true,
          studyDone: true,
          practiceDone: true,
          consolidationDone: true,
          quizScore: score,
          contentAt: stampFromJourney(seed.journey_start_date, week, 0, 8 + trackIndex),
          studyAt: stampFromJourney(seed.journey_start_date, week, 0, 9 + trackIndex),
          practiceAt: stampFromJourney(seed.journey_start_date, week, 1, 10 + trackIndex),
          consolidationAt: stampFromJourney(seed.journey_start_date, week, 2, 11 + trackIndex),
          quizAt: stampFromJourney(seed.journey_start_date, week, 3, 12 + trackIndex),
          updatedAt: stampFromJourney(seed.journey_start_date, week, 3, 12 + trackIndex),
        };
      } else if (week === doneWeeks + 1) {
        progress[key] = {
          contentDone: true,
          studyDone: true,
          practiceDone: track === "leilao",
          consolidationDone: false,
          quizScore: 0,
          contentAt: stampFromJourney(seed.journey_start_date, week, 0, 8 + trackIndex),
          studyAt: stampFromJourney(seed.journey_start_date, week, 0, 9 + trackIndex),
          practiceAt:
            track === "leilao" ? stampFromJourney(seed.journey_start_date, week, 2, 11) : null,
          consolidationAt: null,
          quizAt: null,
          updatedAt: stampFromJourney(seed.journey_start_date, week, 2, 11 + trackIndex),
        };
      } else {
        progress[key] = defaultProgress();
      }
    }
  });

  return progress;
}

function upgradeProgress(existing, seed) {
  const upgraded = { ...(existing || {}) };
  const seeded = buildSeedProgress(seed);

  Object.keys(seeded).forEach((key) => {
    upgraded[key] = {
      ...defaultProgress(),
      ...seeded[key],
      ...(upgraded[key] || {}),
    };
  });

  ensureAllWeeks(upgraded);
  return upgraded;
}

function seedLocalParticipantsIfNeeded() {
  const users = readLocalUsers();
  let changed = false;

  SEEDED_PARTICIPANTS.forEach((seed) => {
    const presetProfile = normalizeProfile({
      id: seed.id,
      display_name: seed.display_name,
      email: seed.email,
      role: seed.role,
      journey_start_date: "2026-04-01",
    });

    let user = users.find((item) => item.email.toLowerCase() === seed.email.toLowerCase());
    const resetsFormerMentor = Boolean(user && user.role === "mentor" && seed.role !== "mentor");
    if (!user) {
      user = {
        id: seed.id,
        email: seed.email,
        password: seed.password,
        display_name: seed.display_name,
        role: seed.role,
        journey_start_date: seed.journey_start_date,
        xp: 0,
        avatar_path: presetProfile.avatar_path,
      };
      users.push(user);
      changed = true;
    } else {
      user.id = seed.id;
      user.display_name = seed.display_name;
      user.role = seed.role;
      user.avatar_path = presetProfile.avatar_path;
      user.journey_start_date = seed.journey_start_date;
      changed = true;
    }

    const upgradedProgress = resetsFormerMentor
      ? buildSeedProgress(seed)
      : upgradeProgress(readLocalProgress(user.id), seed);
    writeLocalProgress(user.id, upgradedProgress);

    const flags = mergeFlags(presetProfile, readLocalFlags(user.id));
    writeLocalFlags(user.id, { ...flags, ...(seed.seedPlan.flags || {}) });
  });

  if (changed) {
    writeLocalUsers(users);
  }
}

function buildSupabaseProfilePayload(seed) {
  const profile = normalizeProfile(seed);
  return {
    id: profile.id,
    email: profile.email,
    display_name: profile.display_name,
    role: profile.role,
    journey_start_date: profile.journey_start_date,
    avatar_path: profile.avatar_path,
    character_name: profile.archetypeName,
    character_role: profile.symbol,
    character_trait: profile.power,
    character_motto: profile.motto,
    xp: profile.xp || 0,
  };
}

function buildSupabaseProgressPayload(seed) {
  return Object.entries(buildSeedProgress(seed)).map(([key, item]) => {
    const [track, rawWeek] = key.split(":");
    return {
      user_id: seed.id,
      track,
      week: Number(rawWeek),
      content_done: item.contentDone,
      study_done: item.studyDone,
      practice_done: item.practiceDone,
      consolidation_done: item.consolidationDone,
      quiz_score: item.quizScore,
      updated_at: item.updatedAt || new Date().toISOString(),
    };
  });
}

async function seedSupabaseParticipantsIfNeeded() {
  const profilePayload = SEEDED_PARTICIPANTS.map(buildSupabaseProfilePayload);
  const { error: profileError } = await supabase.from("profiles").upsert(profilePayload, {
    onConflict: "id",
  });
  if (profileError) throw profileError;

  await Promise.all(
    SEEDED_PARTICIPANTS.map(async (seed) => {
      const { count, error: countError } = await supabase
        .from("weekly_progress")
        .select("id", { count: "exact", head: true })
        .eq("user_id", seed.id);
      if (countError) throw countError;
      if (count && count > 0) return;

      const progressPayload = buildSupabaseProgressPayload(seed);
      if (!progressPayload.length) return;

      const { error: progressError } = await supabase.from("weekly_progress").insert(progressPayload);
      if (progressError) throw progressError;
    }),
  );
}

async function localSignUp(name, email, password) {
  const users = readLocalUsers();
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("Este e-mail ja esta cadastrado.");
  }
  const id = crypto.randomUUID();
  const baseProfile = normalizeProfile({
    id,
    email,
    display_name: name || email.split("@")[0],
    role: "player",
    journey_start_date: new Date().toISOString().slice(0, 10),
    avatar_path: pickAvatar(id),
  });
  const user = {
    id,
    email,
    password,
    display_name: baseProfile.display_name,
    role: "player",
    journey_start_date: baseProfile.journey_start_date,
    xp: 0,
    avatar_path: baseProfile.avatar_path,
  };
  users.push(user);
  writeLocalUsers(users);
  writeLocalProgress(id, {});
  writeLocalFlags(id, defaultFlagsForProfile(baseProfile));
  persistLocalSession(id);
  return baseProfile;
}

async function localSignIn(email, password) {
  const users = readLocalUsers();
  const user = users.find(
    (item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password,
  );
  if (!user) throw new Error("Credenciais invalidas.");
  persistLocalSession(user.id);
  return normalizeProfile(user);
}

async function ensureSupabaseProfile(user, nameHint = "") {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw error;
  if (data) return normalizeProfile(data);

  const baseProfile = normalizeProfile({
    id: user.id,
    email: user.email,
    display_name: nameHint || user.user_metadata?.name || user.email,
    role: "player",
    journey_start_date: new Date().toISOString().slice(0, 10),
    avatar_path: pickAvatar(user.id),
  });

  const payload = {
    id: user.id,
    email: baseProfile.email,
    display_name: baseProfile.display_name,
    role: baseProfile.role,
    journey_start_date: baseProfile.journey_start_date,
    xp: 0,
    avatar_path: baseProfile.avatar_path,
    character_name: baseProfile.archetypeName,
    character_role: baseProfile.symbol,
    character_trait: baseProfile.power,
    character_motto: baseProfile.motto,
  };

  const { data: created, error: createError } = await supabase
    .from("profiles")
    .insert(payload)
    .select("*")
    .single();

  if (createError) throw createError;
  return normalizeProfile(created);
}

async function loadSupabaseProgress(userId) {
  const { data, error } = await supabase
    .from("weekly_progress")
    .select("*")
    .eq("user_id", userId);
  if (error) throw error;
  const mapped = {};
  (data || []).forEach((row) => {
    if (isLegacyPilotProgress(row)) return;

    mapped[progressKey(row.track, row.week)] = {
      ...defaultProgress(),
      contentDone: row.content_done || row.study_done,
      studyDone: row.study_done,
      practiceDone: row.practice_done,
      consolidationDone: row.consolidation_done,
      quizScore: row.quiz_score,
      contentAt: row.content_done || row.study_done ? row.updated_at : null,
      updatedAt: row.updated_at,
    };
  });
  ensureAllWeeks(mapped);
  return mapped;
}

async function saveSupabaseProgress(userId, track, week, item) {
  const payload = {
    user_id: userId,
    track,
    week,
    content_done: item.contentDone,
    study_done: item.studyDone,
    practice_done: item.practiceDone,
    consolidation_done: item.consolidationDone,
    quiz_score: item.quizScore,
    updated_at: new Date().toISOString(),
  };
  const { error } = await supabase.from("weekly_progress").upsert(payload, {
    onConflict: "user_id,track,week",
  });
  if (error) throw error;
}

function calcWeekCompletion(item) {
  const tasksDone =
    Number(item.studyDone) + Number(item.practiceDone) + Number(item.consolidationDone);
  const taskRatio = tasksDone / 3;
  const quizRatio = clamp((item.quizScore || 0) / 100, 0, 1);
  return Math.round((taskRatio * 0.7 + quizRatio * 0.3) * 100);
}

function calcTrackProgress(progressMap, trackId) {
  const weeks = getTrackWeeks(trackId);
  const total = weeks.reduce(
    (sum, week) => sum + calcWeekCompletion(getProgressItem(progressMap, trackId, week.week)),
    0,
  );
  return Math.round(total / weeks.length);
}

function isWeekComplete(row, week) {
  if (row.display_name === "Leticia" && week >= 5 && !row.flags.financialModuleDone) {
    return false;
  }

  return TRACK_ORDER.every((track) => {
    const item = getProgressItem(row.progress, track, week);
    return (
      item.studyDone &&
      item.practiceDone &&
      item.consolidationDone &&
      (item.quizScore || 0) >= QUIZ_PASSING_SCORE
    );
  });
}

function weekIsUnlocked(row, week) {
  if (week === 1) return true;
  if (row.display_name === "Leticia" && week >= 5 && !row.flags.financialModuleDone) {
    return false;
  }
  return isWeekComplete(row, week - 1);
}

function getActiveWeek(row) {
  for (let week = 1; week <= TOTAL_WEEKS; week += 1) {
    if (weekIsUnlocked(row, week) && !isWeekComplete(row, week)) {
      return week;
    }
  }
  return TOTAL_WEEKS;
}

function getWeekStatus(row, week) {
  if (isWeekComplete(row, week)) return "done";
  if (week === getActiveWeek(row) && weekIsUnlocked(row, week)) return "active";
  return week >= 5 ? "preview" : "locked";
}

function getCurrentStreak(row) {
  let streak = 0;
  for (let week = 1; week <= TOTAL_WEEKS; week += 1) {
    if (isWeekComplete(row, week)) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

function getWeekStreak(row, week) {
  if (!isWeekComplete(row, week)) return 0;
  let streak = 0;
  for (let cursor = 1; cursor <= week; cursor += 1) {
    streak = isWeekComplete(row, cursor) ? streak + 1 : 0;
  }
  return streak;
}

function isFinancialWeek(week) {
  return week === 5 || week === 6;
}

function getWeekCompletionDate(row, week) {
  const timestamps = [];
  TRACK_ORDER.forEach((track) => {
    const item = getProgressItem(row.progress, track, week);
    [item.studyAt, item.practiceAt, item.consolidationAt, item.quizAt]
      .filter(Boolean)
      .forEach((value) => timestamps.push(new Date(value).getTime()));
  });
  if (!timestamps.length) return null;
  return new Date(Math.max(...timestamps));
}

function isEarlyBird(row, week) {
  if (!isWeekComplete(row, week)) return false;
  const completedAt = getWeekCompletionDate(row, week);
  if (!completedAt) return false;
  const completedDay = completedAt.getDay();
  if (completedDay === 0 || completedDay > 4) return false;

  if (row.display_name === "Eliz") {
    return TRACK_ORDER.every((track) => {
      const practiceAt = getProgressItem(row.progress, track, week).practiceAt;
      if (!practiceAt) return false;
      const practiceDay = new Date(practiceAt).getDay();
      return practiceDay !== 0 && practiceDay <= 4;
    });
  }

  return true;
}

function getTrackWeekXp(row, track, week) {
  const item = getProgressItem(row.progress, track, week);
  let xp = 0;

  if (item.studyDone) xp += TASK_META.studyDone.xp;

  if (item.practiceDone) {
    const practiceXp =
      row.display_name === "Enzo" && !row.flags.budgetChallengeDone
        ? Math.round(TASK_META.practiceDone.xp * 0.8)
        : TASK_META.practiceDone.xp;
    xp += practiceXp;
  }

  if (item.consolidationDone) xp += TASK_META.consolidationDone.xp;

  if ((item.quizScore || 0) > 0) {
    let quizXp = item.quizScore * 0.4;
    if (row.display_name === "Luca" && !row.flags.realEstateVisitDone && track === "house_flipping") {
      quizXp *= 0.5;
    }
    xp += Math.round(quizXp);

    if (row.display_name === "Eliz" && isFinancialWeek(week)) {
      xp += 15;
    }
  }

  if (row.display_name === "Enzo" && week === 1 && isWeekCompleteForTrack(row, track, week)) {
    xp += 10;
  }

  return xp;
}

function isWeekCompleteForTrack(row, track, week) {
  const item = getProgressItem(row.progress, track, week);
  return (
    item.studyDone &&
    item.practiceDone &&
    item.consolidationDone &&
    (item.quizScore || 0) >= QUIZ_PASSING_SCORE
  );
}

function getSynergyBonus(row, rows, week) {
  if (!["Enzo", "Leticia"].includes(row.display_name)) return 0;
  const enzo = rows.find((item) => item.display_name === "Enzo");
  const leticia = rows.find((item) => item.display_name === "Leticia");
  if (!enzo || !leticia) return 0;
  return isWeekComplete(enzo, week) && isWeekComplete(leticia, week) ? 15 : 0;
}

function getFeedbackBonus(row, week) {
  if (row.isMentor) return 0;
  return getFeedbackEntry(row.id, week)?.text ? MENTOR_FEEDBACK_XP : 0;
}

function getWeekSubtotal(row, rows, week) {
  if (row.isMentor) return 0;
  let subtotal = TRACK_ORDER.reduce((sum, track) => sum + getTrackWeekXp(row, track, week), 0);

  if (row.display_name === "Leticia" && row.flags.financialModuleDone && week === 4) {
    subtotal += 40;
  }

  if (row.display_name === "Luca" && isWeekComplete(row, week)) {
    subtotal += 5;
  }

  if (isEarlyBird(row, week)) {
    subtotal += 5;
  }

  subtotal += getFeedbackBonus(row, week);
  subtotal += getSynergyBonus(row, rows, week);

  return subtotal;
}

function getWeekXp(row, rows, collectiveMap, week) {
  if (row.isMentor) return 0;
  const streak = getWeekStreak(row, week);
  const multiplier = streak >= 5 ? 2 : streak >= 3 ? 1.5 : 1;
  const subtotal = getWeekSubtotal(row, rows, week);
  const collectiveBonus = collectiveMap[week]?.completed ? MISSION_REWARD_XP : 0;
  return Math.round(subtotal * multiplier + collectiveBonus);
}

function getWeekCeremonyQuote(row, week) {
  return getFeedbackEntry(row.id, week)?.text?.trim() || WEEK_CEREMONY_FALLBACK_QUOTE;
}

function buildWeekCeremony(row, week) {
  const nextWeek = week < TOTAL_WEEKS ? week + 1 : null;
  return {
    week,
    nextWeek,
    xp: getWeekXp(row, state.mentorRows, state.collectiveMap, week),
    title: row.title?.label || getTitleByXp(row.xp).label,
    quote: getWeekCeremonyQuote(row, week),
  };
}

function buildCollectiveMap(rows) {
  const players = rows.filter((row) => !row.isMentor);
  const map = {};

  for (let week = 1; week <= TOTAL_WEEKS; week += 1) {
    const mission = COLLECTIVE_MISSIONS[week];
    const xpCurrent = players.reduce((sum, row) => sum + getWeekSubtotal(row, players, week), 0);
    map[week] = {
      ...mission,
      week,
      xpCurrent,
      completed: xpCurrent >= mission.xpMeta,
    };
  }

  return map;
}

function getTitleByXp(xp) {
  return XP_TITLES.find((item) => xp >= item.minXp && xp <= item.maxXp) || XP_TITLES[0];
}

function getNextTitleByXp(xp) {
  return XP_TITLES.find((item) => item.minXp > xp) || null;
}

function computeBadges(row, rows, collectiveMap) {
  const earned = [];
  const completedWeeks = countCompletedWeeks(row);
  const leilaoProgress = calcTrackProgress(row.progress, "leilao");
  const flipProgress = calcTrackProgress(row.progress, "house_flipping");
  const avgQuiz = getAverageQuiz(row);

  if (completedWeeks >= 1) earned.push(BADGE_DEFS[0]);
  if (getCurrentStreak(row) >= 3) earned.push(BADGE_DEFS[1]);
  if (rangeCompleted(row, 1, 4)) earned.push(BADGE_DEFS[2]);
  if (row.display_name === "Leticia" && row.flags.financialModuleDone) earned.push(BADGE_DEFS[3]);
  if (row.display_name === "Luca" && getCurrentStreak(row) >= 4) earned.push(BADGE_DEFS[4]);
  if (leilaoProgress >= 80 && flipProgress >= 80 && avgQuiz >= 85 && row.xp >= 2000) {
    earned.push(BADGE_DEFS[5]);
  }

  const earnedIds = new Set(earned.map((item) => item.id));
  const next = BADGE_DEFS.find((item) => !earnedIds.has(item.id)) || null;

  return { earned, next };
}

function rangeCompleted(row, startWeek, endWeek) {
  for (let week = startWeek; week <= endWeek; week += 1) {
    if (!isWeekComplete(row, week)) return false;
  }
  return true;
}

function countCompletedWeeks(row) {
  let total = 0;
  for (let week = 1; week <= TOTAL_WEEKS; week += 1) {
    if (isWeekComplete(row, week)) total += 1;
  }
  return total;
}

function getAverageQuiz(row) {
  const scores = [];
  TRACK_ORDER.forEach((track) => {
    for (let week = 1; week <= TOTAL_WEEKS; week += 1) {
      const score = getProgressItem(row.progress, track, week).quizScore || 0;
      if (score > 0) scores.push(score);
    }
  });
  if (!scores.length) return 0;
  return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
}

function countTasks(row) {
  let done = 0;
  let total = 0;
  TRACK_ORDER.forEach((track) => {
    for (let week = 1; week <= TOTAL_WEEKS; week += 1) {
      const item = getProgressItem(row.progress, track, week);
      Object.keys(TASK_META).forEach((taskKey) => {
        total += 1;
        if (item[taskKey]) done += 1;
      });
    }
  });
  return { done, total };
}

function expectedWeek(startDate) {
  const start = new Date(`${startDate}T00:00:00`);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return clamp(Math.floor(diffDays / 7) + 1, 1, TOTAL_WEEKS);
}

function latestWeekQuiz(row, referenceWeek) {
  const weekToUse = clamp(referenceWeek, 1, TOTAL_WEEKS);
  const scores = TRACK_ORDER.map((track) => getProgressItem(row.progress, track, weekToUse).quizScore || 0)
    .filter((score) => score > 0);
  if (scores.length) {
    return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length);
  }
  if (weekToUse > 1) return latestWeekQuiz(row, weekToUse - 1);
  return 0;
}

function getFocusTag(row, classWeek) {
  const currentWeek = clamp(classWeek, 1, TOTAL_WEEKS);
  if (countCompletedWeeks(row) === TOTAL_WEEKS) return "excelente";
  if (countCompletedWeeks(row) + 1 < currentWeek) return "recuperar_atraso";
  if (latestWeekQuiz(row, currentWeek) > 0 && latestWeekQuiz(row, currentWeek) < QUIZ_PASSING_SCORE) {
    return "refazer_quiz";
  }
  const activeWeek = getActiveWeek(row);
  if (TRACK_ORDER.some((track) => !getProgressItem(row.progress, track, activeWeek).practiceDone)) {
    return "pratica_pendente";
  }
  return "em_dia";
}

function collectMetrics(row, classWeek) {
  const taskCounts = countTasks(row);
  const leilaoProgress = calcTrackProgress(row.progress, "leilao");
  const flipProgress = calcTrackProgress(row.progress, "house_flipping");
  return {
    leilaoProgress,
    flipProgress,
    progressoGeral: Math.round((leilaoProgress + flipProgress) / 2),
    quizUltimaSemana: latestWeekQuiz(row, classWeek),
    tarefasConcluidas: taskCounts.done,
    tarefasTotal: taskCounts.total,
    streak: getCurrentStreak(row),
    focoRecomendado: getFocusTag(row, classWeek),
    feedbackPendente: !row.isMentor && !getFeedbackEntry(row.id, classWeek),
  };
}

async function collectParticipantRows() {
  let rows = [];

  if (mode === "supabase") {
    const [profilesResp, progressResp, feedbackResp] = await Promise.all([
      supabase
        .from("profiles")
        .select(
          "id,email,display_name,role,journey_start_date,xp,avatar_path,character_name,character_role,character_trait,character_motto",
        ),
      supabase
        .from("weekly_progress")
        .select("user_id,track,week,content_done,study_done,practice_done,consolidation_done,quiz_score,updated_at"),
      supabase.from("mentor_feedbacks").select("user_id,week,text,updated_at"),
    ]);

    if (profilesResp.error) throw profilesResp.error;
    if (progressResp.error) throw progressResp.error;
    if (feedbackResp.error) throw feedbackResp.error;

    const feedbackStore = {};
    (feedbackResp.data || []).forEach((entry) => {
      if (isLegacyPilotFeedback(entry)) return;

      feedbackStore[feedbackKey(entry.user_id, entry.week)] = {
        text: entry.text,
        updatedAt: entry.updated_at,
      };
    });
    state.feedbackStore = feedbackStore;

    state.realMissionStore = readRealMissionStore();

    const progressByUser = new Map();
    (progressResp.data || []).forEach((entry) => {
      if (isLegacyPilotProgress(entry)) return;

      const bucket = progressByUser.get(entry.user_id) || {};
      bucket[progressKey(entry.track, entry.week)] = {
        ...defaultProgress(),
        contentDone: entry.content_done || entry.study_done,
        studyDone: entry.study_done,
        practiceDone: entry.practice_done,
        consolidationDone: entry.consolidation_done,
        quizScore: entry.quiz_score,
        updatedAt: entry.updated_at,
      };
      progressByUser.set(entry.user_id, bucket);
    });

    rows = (profilesResp.data || []).map((raw) => {
      const profile = normalizeProfile(raw);
      const progress = progressByUser.get(profile.id) || {};
      ensureAllWeeks(progress);
      return {
        ...profile,
        progress,
        flags: mergeFlags(profile, {}),
      };
    });
  } else {
    rows = readLocalUsers().map((raw) => {
      const profile = normalizeProfile(raw);
      const progress = readLocalProgress(profile.id);
      ensureAllWeeks(progress);
      return {
        ...profile,
        progress,
        flags: mergeFlags(profile, readLocalFlags(profile.id)),
      };
    });
  }

  const classWeek = clamp(
    rows
      .filter((row) => !row.isMentor)
      .reduce((maxWeek, row) => Math.max(maxWeek, expectedWeek(row.journey_start_date)), 1),
    1,
    TOTAL_WEEKS,
  );
  const collectiveMap = buildCollectiveMap(rows);

  const finalized = rows
    .map((row) => {
      const xp = row.isMentor
        ? 0
        : Array.from({ length: TOTAL_WEEKS }, (_, index) =>
            getWeekXp(row, rows, collectiveMap, index + 1),
          ).reduce((sum, value) => sum + value, 0);
      const title = getTitleByXp(xp);
      return {
        ...row,
        xp,
        title,
        nextTitle: getNextTitleByXp(xp),
        metrics: collectMetrics({ ...row, xp }, classWeek),
      };
    })
    .map((row) => ({
      ...row,
      badges: computeBadges(row, rows, collectiveMap),
    }))
    .sort((a, b) => b.xp - a.xp);

  return { rows: finalized, collectiveMap, classWeek };
}

async function refreshComputedState() {
  const { rows, collectiveMap, classWeek } = await collectParticipantRows();
  state.mentorRows = rows;
  state.collectiveMap = collectiveMap;
  state.classWeek = classWeek;
  state.leaderboard = rows.filter((row) => !row.isMentor);

  if (state.profile) {
    const current = rows.find((row) => row.id === state.profile.id);
    if (current) {
      state.currentRow = current;
      state.profile = normalizeProfile(current);
      state.progress = current.progress;
      state.flags = current.flags;
      if (mode === "local") {
        const users = readLocalUsers();
        const index = users.findIndex((user) => user.id === current.id);
        if (index >= 0) {
          users[index].xp = current.xp;
          users[index].avatar_path = current.avatar_path;
          writeLocalUsers(users);
        }
      }
    }
  }
}

function setFeedback(message, isError = false) {
  els.authFeedback.textContent = message || "";
  els.authFeedback.classList.toggle("error", isError);
}

function applyEntryModeCopy() {
  if (mode === "local" || mode === "supabase") {
    els.authEyebrow.textContent = "Arena da Arrematação";
    els.authHeading.textContent = "Escolha seu personagem";
    els.authDescription.textContent =
      "Voce entra como um pino no tabuleiro: avance casa por casa, abra conteudo, faca o quiz e destrave a semana.";
    els.authView.classList.add("auth-panel-local");
    return;
  }

  els.authEyebrow.textContent = "Onboarding da turma";
  els.authHeading.textContent = "Entre com seu participante e acompanhe a jornada completa.";
  els.authDescription.textContent =
    "O design, as regras de XP e as identidades seguem o `DESIGN_SPEC.md`. Cada perfil entra com cor, poder, fraqueza e ritmo proprio.";
  els.authView.classList.remove("auth-panel-local");
}

function applyAuthMode() {
  const isSignup = state.authMode === "signup";
  els.authTitle.textContent = isSignup ? "Criar conta" : "Entrar";
  els.authSubmitBtn.textContent = isSignup ? "Criar conta" : "Entrar";
  els.switchAuthBtn.textContent = isSignup
    ? "Ja tenho conta"
    : "Nao tem conta? Criar agora";
  els.nameInput.closest("label").classList.toggle("hidden", !isSignup);
  setFeedback("");
}

function switchAuthMode() {
  state.authMode = state.authMode === "login" ? "signup" : "login";
  applyAuthMode();
}

function getViewerActiveWeek(row) {
  if (!row) return 1;
  if (row.isMentor) return clamp(state.classWeek || 1, 1, TOTAL_WEEKS);
  return getActiveWeek(row);
}

function getViewerWeekStatus(row, week) {
  if (!row) return "locked";
  if (row.isMentor) {
    if (week < state.classWeek) return "done";
    if (week === state.classWeek) return "active";
    return week >= 5 ? "preview" : "locked";
  }
  return getWeekStatus(row, week);
}

function getWeekTrackProgress(row, track, week) {
  return calcWeekCompletion(getProgressItem(row.progress, track, week));
}

function getClassTrackWeekProgress(track, week) {
  const players = state.leaderboard.filter((item) => !item.isMentor);
  if (!players.length) return 0;

  const total = players.reduce((sum, item) => sum + getWeekTrackProgress(item, track, week), 0);
  return Math.round(total / players.length);
}

function getDisplayedTrackWeekProgress(row, track, week) {
  if (row?.isMentor) return getClassTrackWeekProgress(track, week);
  return getWeekTrackProgress(row, track, week);
}

function getDefaultBoardTrack(row, week) {
  const ranked = TRACK_ORDER.map((track) => ({
    track,
    progress: getDisplayedTrackWeekProgress(row, track, week),
    complete: row?.isMentor ? getDisplayedTrackWeekProgress(row, track, week) >= 100 : isWeekCompleteForTrack(row, track, week),
  })).sort((a, b) => {
    if (a.complete !== b.complete) return a.complete ? 1 : -1;
    if (a.progress !== b.progress) return a.progress - b.progress;
    return TRACK_ORDER.indexOf(a.track) - TRACK_ORDER.indexOf(b.track);
  });

  return ranked[0]?.track || TRACK_ORDER[0];
}

function getRecommendedBoardStep(row, track, week) {
  if (!row || row.isMentor) return "objective";

  const item = getProgressItem(row.progress, track, week);

  if (!item.contentDone) return "objective";
  if (!item.studyDone) return "study";
  if (!item.practiceDone) return "practice";
  if ((item.quizScore || 0) < QUIZ_PASSING_SCORE) return "quiz";
  if (!item.consolidationDone) return "consolidation";
  return "unlock";
}

function buildBoardSteps(row, track, week) {
  const weekData = getTrackWeek(track, week);
  const item = row ? getProgressItem(row.progress, track, week) : defaultProgress();
  const study = weekData?.study || {};
  const externalResources = getExternalStudyResources(study);
  const featuredLessonResource = getFeaturedLessonResource(study);
  const weekComplete = row ? isWeekComplete(row, week) : false;
  const trackComplete = row ? isWeekCompleteForTrack(row, track, week) : false;
  const recommended = getRecommendedBoardStep(row, track, week);

  const steps = BOARD_STEP_META.map((meta) => {
    let done = false;
    let helper = meta.kicker;

    switch (meta.id) {
      case "start":
        done = true;
        helper = weekData?.focus || meta.kicker;
        break;
      case "objective":
        done =
          row?.isMentor ||
          item.contentDone ||
          item.studyDone ||
          item.practiceDone ||
          item.consolidationDone ||
          (item.quizScore || 0) >= QUIZ_PASSING_SCORE;
        helper = `${weekData?.shouldMaster?.length || 0} metas para dominar`;
        break;
      case "lesson":
        done = item.contentDone;
        helper = featuredLessonResource
          ? `Abrir ${featuredLessonResource.kind.toLowerCase()} principal`
          : "Abrir a leitura principal";
        break;
      case "materials":
        done = item.contentDone;
        helper = externalResources.length ? `${externalResources.length} conteudos reais` : "Guias da jornada";
        break;
      case "case":
        done = item.contentDone || item.practiceDone;
        helper = "Entender o caso antes de agir";
        break;
      case "study":
        done = item.studyDone;
        helper = item.studyDone ? "Estudo marcado" : meta.kicker;
        break;
      case "practice":
        done = item.practiceDone;
        helper = item.practiceDone ? "Pratica aplicada" : meta.kicker;
        break;
      case "quiz":
        done = (item.quizScore || 0) >= QUIZ_PASSING_SCORE;
        helper = item.quizScore ? `Ultima nota ${item.quizScore}` : meta.kicker;
        break;
      case "consolidation":
        done = item.consolidationDone;
        helper = item.consolidationDone ? "Consolidado" : meta.kicker;
        break;
      case "unlock":
        done = weekComplete;
        helper = weekComplete
          ? "Proxima semana liberada"
          : trackComplete
            ? "Falta fechar a outra trilha"
            : "Feche esta trilha para destravar";
        break;
      default:
        break;
    }

    return {
      ...meta,
      done,
      helper,
      tone: done ? "done" : meta.id === recommended ? "next" : "open",
      recommended: meta.id === recommended,
    };
  });

  const currentStep =
    steps.find((step) => step.recommended) || steps.find((step) => !step.done) || steps[steps.length - 1];

  return steps.map((step) => {
    let visualTone = "locked";
    const isContentClusterOpen =
      !item.contentDone && ["objective", "lesson", "materials", "case"].includes(step.id);

    if (step.done) {
      visualTone = "done";
    } else if (step.number === currentStep.number) {
      visualTone = "active";
    } else if (step.number === currentStep.number + 1) {
      visualTone = "next";
    } else if (isContentClusterOpen) {
      visualTone = "open";
    }

    return {
      ...step,
      visualTone,
    };
  });
}

function syncSelectedWeek() {
  const row = state.currentRow;
  if (!row) {
    state.selectedWeek = 1;
    return;
  }
  const fallbackWeek = getViewerActiveWeek(row);
  if (!state.selectedWeek) {
    state.selectedWeek = fallbackWeek;
    return;
  }
  const status = getViewerWeekStatus(row, state.selectedWeek);
  if (status === "active" || status === "done") return;
  state.selectedWeek = fallbackWeek;
}

function syncBoardSelection() {
  const row = state.currentRow;
  if (!row) {
    state.selectedBoardTrack = TRACK_ORDER[0];
    state.selectedBoardStep = "objective";
    return;
  }

  const week = state.selectedWeek || getViewerActiveWeek(row);
  if (!state.selectedBoardTrack || !TRACK_ORDER.includes(state.selectedBoardTrack)) {
    state.selectedBoardTrack = getDefaultBoardTrack(row, week);
  }

  const availableSteps = buildBoardSteps(row, state.selectedBoardTrack, week).map((step) => step.id);
  const recommendedStep = getRecommendedBoardStep(row, state.selectedBoardTrack, week);

  if (!state.selectedBoardStep || !availableSteps.includes(state.selectedBoardStep)) {
    state.selectedBoardStep = recommendedStep;
  }
}

function openWeekCeremony(week) {
  const row = state.currentRow;
  if (!row || row.isMentor || !isWeekComplete(row, week)) return;

  state.weekCeremony = buildWeekCeremony(row, week);
  state.selectedWeek = week;
  state.selectedBoardStep = "unlock";
  state.boardPanelOpen = false;
  state.resourceContext = null;
  state.modalResourceContext = null;
  state.inlineQuizStatus = null;
}

function maybeOpenWeekCeremony(week, wasComplete) {
  if (wasComplete || state.weekCeremony || !state.currentRow || state.currentRow.isMentor) return;
  if (isWeekComplete(state.currentRow, week)) openWeekCeremony(week);
}

function closeWeekCeremony(advance = false) {
  const ceremony = state.weekCeremony;
  if (!ceremony) return;

  state.weekCeremony = null;
  state.boardPanelOpen = false;
  state.resourceContext = null;
  state.modalResourceContext = null;
  state.inlineQuizStatus = null;

  if (advance && ceremony.nextWeek && state.currentRow) {
    state.selectedWeek = ceremony.nextWeek;
    state.selectedBoardTrack = getDefaultBoardTrack(state.currentRow, ceremony.nextWeek);
    state.selectedBoardStep = null;
  } else {
    state.selectedWeek = ceremony.week;
    state.selectedBoardStep = "unlock";
  }

  render();
}

function getWeekIntroKey(row, week) {
  return `${LS_WEEK_INTRO_PREFIX}${row?.id || "anon"}_${week}`;
}

function shouldShowWeekIntro(row, week) {
  if (!row || row.isMentor) return false;
  return localStorage.getItem(getWeekIntroKey(row, week)) !== "true";
}

function closeWeekIntro(openCurrentStep = false) {
  const row = state.currentRow;
  const week = state.selectedWeek || getViewerActiveWeek(row);
  if (row) {
    localStorage.setItem(getWeekIntroKey(row, week), "true");
  }

  state.weekIntroOpen = false;
  state.resourceContext = null;
  state.modalResourceContext = null;
  state.inlineQuizStatus = null;

  if (openCurrentStep && row && state.selectedBoardTrack) {
    state.selectedBoardStep = getRecommendedBoardStep(row, state.selectedBoardTrack, week);
    state.boardPanelOpen = true;
  }

  render();
}

function getBoardStepIcon(stepId) {
  const icons = {
    start: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 4v16" />
        <path d="M8 5h8l-1.5 3L16 11H8z" />
      </svg>
    `,
    objective: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="7" />
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M22 12h-3M12 22v-3M2 12h3" />
      </svg>
    `,
    lesson: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 6.5v11l9-5.5z" />
      </svg>
    `,
    materials: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 4h8l4 4v12H7z" />
        <path d="M15 4v4h4" />
        <path d="M10 13h6M10 17h6" />
      </svg>
    `,
    case: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 5h8v3h3v11H5V8h3z" />
        <path d="M9 12h6M9 16h4" />
      </svg>
    `,
    study: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 6.5A3.5 3.5 0 0 1 9.5 3H18v14.5A3.5 3.5 0 0 0 14.5 14H6z" />
        <path d="M6 6.5A3.5 3.5 0 0 0 2.5 3H1v14h5" />
      </svg>
    `,
    practice: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M13 2 5 14h5l-1 8 8-12h-5z" />
      </svg>
    `,
    quiz: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 18h6" />
        <path d="M10 14.5c0-1.8 1-2.6 2-3.3.9-.7 2-1.4 2-3.2A3.8 3.8 0 0 0 10.2 4 4 4 0 0 0 6 8" />
        <circle cx="12" cy="19" r="1" fill="currentColor" stroke="none" />
      </svg>
    `,
    consolidation: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 13l4 4L19 7" />
      </svg>
    `,
    unlock: `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </svg>
    `,
  };

  return icons[stepId] || icons.start;
}

function applyTheme(profile) {
  const root = document.documentElement;
  root.style.setProperty("--participant-color", profile.colors.primary);
  root.style.setProperty("--participant-bg", profile.colors.background);
  root.style.setProperty("--participant-text", profile.colors.text);
}

function renderPilotRoster() {
  els.pilotRoster.innerHTML = SEEDED_PARTICIPANTS.map((participant) => {
    const profile = normalizeProfile(participant);
    const meta = PARTICIPANT_CARD_META[profile.id] || {
      age: "",
      symbol: profile.symbol || profile.display_name.slice(0, 2),
      badge: getTitleByXp(profile.xp || 0).label,
    };
    const selected = state.selectedRosterParticipant === profile.id;
    return `
      <button
        type="button"
        class="roster-card ${selected ? "selected" : ""}"
        style="--roster-color:${profile.colors.primary}; --roster-bg:${profile.colors.background}; --roster-text:${profile.colors.text};"
        data-select-participant="${profile.id}"
        aria-pressed="${selected ? "true" : "false"}"
        aria-label="Selecionar ${profile.display_name}"
      >
        <span class="roster-card-top">
          <span class="roster-symbol" aria-hidden="true">${meta.symbol}</span>
          <span class="roster-age">${meta.age} anos</span>
        </span>
        <span class="roster-card-bottom">
          <strong>${profile.display_name}</strong>
          <span class="roster-archetype">${profile.archetypeName}</span>
          <span class="roster-motto">${profile.motto.replace(/^"|"$/g, "")}</span>
          <span class="roster-title-badge">${meta.badge}</span>
        </span>
      </button>
    `;
  }).join("");
  els.enterArenaBtn.classList.toggle("hidden", !state.selectedRosterParticipant);
}

async function quickLoginParticipant(userId) {
  if (mode === "local") {
    const raw = readLocalUsers().find((user) => user.id === userId);
    if (!raw) {
      throw new Error("Nao encontrei este participante para entrar.");
    }

    const profile = normalizeProfile(raw);
    persistLocalSession(profile.id);
    await bootstrapSession(
      raw,
      profile,
      readLocalProgress(profile.id),
      readLocalFlags(profile.id),
    );
    return;
  }

  const row =
    state.mentorRows.find((participant) => participant.id === userId) ||
    (findSeededParticipantByHint(userId) ? normalizeProfile(findSeededParticipantByHint(userId)) : null);
  if (!row) {
    throw new Error("Nao encontrei este participante para entrar.");
  }

  persistLocalSession(row.id);
  await bootstrapSession(
    row,
    row,
    await loadSupabaseProgress(row.id),
    defaultFlagsForProfile(row),
  );
}

function renderTopbar() {
  const row = state.currentRow;
  const logged = Boolean(row);
  els.topbarAuth.classList.toggle("hidden", logged);
  els.topbarUser.classList.toggle("hidden", !logged);
  if (!row) {
    els.topbarWeekSubtitle.textContent = "Jornada piloto de 8 semanas";
    return;
  }

  applyTheme(row);
  const week = state.selectedWeek || getViewerActiveWeek(row);
  const track = state.selectedBoardTrack || getDefaultBoardTrack(row, week);
  const trackWeek = getTrackWeek(track, week);
  const xpPill = els.topbarXp.closest(".metric-pill");
  const xpLabel = xpPill?.querySelector("span");
  els.topbarAvatar.src = row.avatar_path;
  els.topbarAvatar.alt = `Avatar de ${row.display_name}`;
  els.topbarName.textContent = row.display_name;
  xpPill?.classList.toggle("mentor-badge-pill", row.isMentor);
  els.topbarStreak.classList.toggle("hidden", row.isMentor);

  if (row.isMentor) {
    if (xpLabel) xpLabel.textContent = "Badge";
    els.topbarSubtitle.textContent = `${row.archetypeName} | Mentor`;
    els.topbarWeekSubtitle.textContent = `Painel do mentor - Semana ${state.classWeek}`;
    els.topbarXp.textContent = "Mentor";
    return;
  }

  if (xpLabel) xpLabel.textContent = "XP";
  els.topbarSubtitle.textContent = `${row.archetypeName} | ${row.title.label}`;
  els.topbarWeekSubtitle.textContent = `Semana ${week} - ${trackWeek?.title || "Jornada em jogo"}`;
  els.topbarXp.textContent = row.xp.toString();
  els.topbarStreak.textContent = `Streak ${row.metrics.streak}`;
}

function buildSpecialActionButtons(row) {
  const actions = [];

  if (row.display_name === "Enzo" && !row.flags.budgetChallengeDone) {
    actions.push({
      action: "budgetChallengeDone",
      label: "Fechar desafio de gastos",
      hint: "Libera o bonus de pratica do Enzo.",
    });
  }

  if (row.display_name === "Leticia" && !row.flags.financialModuleDone) {
    actions.push({
      action: "financialModuleDone",
      label: "Fechar modulo financeiro",
      hint: "Necessario para liberar as semanas 5+.",
    });
  }

  if (row.display_name === "Luca" && !row.flags.realEstateVisitDone) {
    actions.push({
      action: "realEstateVisitDone",
      label: "Registrar visita a imovel",
      hint: "Ajuda a destravar o contexto pratico do Luca.",
    });
  }

  return actions;
}

function buildFocusProgressRow(label, percent, helper) {
  return `
    <article class="focus-progress-card">
      <div class="focus-progress-head">
        <strong>${label}</strong>
        <span>${percent}%</span>
      </div>
      <div class="focus-progress-bar"><span style="width:${percent}%"></span></div>
      <small>${helper}</small>
    </article>
  `;
}

function renderPersonaCard() {
  const row = state.currentRow;
  if (!row) return;

  const week = state.selectedWeek;
  const track = state.selectedBoardTrack;
  const mission = state.collectiveMap[week];
  const trackWeek = getTrackWeek(track, week);
  const leilaoProgress = getDisplayedTrackWeekProgress(row, "leilao", week);
  const flipProgress = getDisplayedTrackWeekProgress(row, "house_flipping", week);
  const averageProgress = Math.round((leilaoProgress + flipProgress) / 2);
  const weekStatus = getViewerWeekStatus(row, week);
  const boardSteps = buildBoardSteps(row, track, week);
  const nextStep = boardSteps.find((step) => step.id === getRecommendedBoardStep(row, track, week));
  const headerLabel = row.isMentor ? `Semana ${week} da turma` : `Semana ${week} em jogo`;
  const scoreValue = row.isMentor ? `${averageProgress}%` : `${row.xp} XP`;
  const scoreHelper = row.isMentor ? "media semanal da turma" : `streak ${row.metrics.streak}`;
  const selectedTrackLabel = track === "leilao" ? "Leilao" : "House Flipping";
  const weekStateLabel =
    weekStatus === "done" ? "Semana fechada" : weekStatus === "active" ? "Semana em andamento" : "Preview";

  els.personaCard.innerHTML = `
    <div class="focus-head">
      <div class="focus-identity">
        <img src="${row.avatar_path}" alt="Avatar ${row.display_name}" />
        <div>
          <p class="eyebrow">${headerLabel}</p>
          <h2>${mission?.title || `Semana ${week}`}</h2>
          <p>${row.display_name} | ${row.archetypeName}</p>
        </div>
      </div>

      <div class="focus-score">
        <span class="status-chip">${row.isMentor ? "Mentor" : row.title.label}</span>
        <strong>${scoreValue}</strong>
        <small>${scoreHelper}</small>
      </div>
    </div>

    <div class="focus-highlight">
      <div>
        <p class="eyebrow">Tabuleiro ativo</p>
        <h3>${selectedTrackLabel} | ${trackWeek?.title || "Semana selecionada"}</h3>
      </div>
      <span class="focus-next-chip">${nextStep ? `Proxima casa: ${nextStep.label}` : "Jornada pronta"}</span>
    </div>

    <div class="focus-progress-grid">
      ${buildFocusProgressRow("Leilao", leilaoProgress, TRACKS.leilao.weeks[week - 1].title)}
      ${buildFocusProgressRow("House Flipping", flipProgress, TRACKS.house_flipping.weeks[week - 1].title)}
      <article class="focus-progress-card focus-progress-card-emphasis">
        <div class="focus-progress-head">
          <strong>Estado da semana</strong>
          <span>${weekStatus === "done" ? "100%" : `${averageProgress}%`}</span>
        </div>
        <div class="focus-progress-bar"><span style="width:${weekStatus === "done" ? 100 : averageProgress}%"></span></div>
        <small>${weekStateLabel}</small>
      </article>
    </div>

    <div class="focus-footer">
      <article class="focus-note">
        <p class="eyebrow">Objetivo rapido</p>
        <strong>${trackWeek?.focus || "Conteudo da semana selecionada"}</strong>
      </article>
      <article class="focus-note">
        <p class="eyebrow">Motto</p>
        <strong>${row.motto}</strong>
      </article>
    </div>
  `;
}

function renderMissionCard() {
  const row = state.currentRow;
  const mission = state.collectiveMap[state.selectedWeek];
  if (!row || !mission) return;

  const progressPct = clamp(Math.round((mission.xpCurrent / mission.xpMeta) * 100), 0, 100);
  const activePlayers = state.leaderboard.filter(
    (item) => getViewerWeekStatus(item, state.selectedWeek) !== "locked",
  ).length;
  const pendingFeedback = state.mentorRows.filter(
    (item) => !item.isMentor && item.metrics.feedbackPendente,
  ).length;
  const specialActions = buildSpecialActionButtons(row);

  els.missionCard.innerHTML = `
    <div class="sidekick-top">
      <div>
        <p class="eyebrow">Missao coletiva</p>
        <h3>${mission.title}</h3>
      </div>
      <span class="status-chip">${mission.completed ? "Meta batida" : `${progressPct}%`}</span>
    </div>

    <div class="mission-progress"><span style="width:${progressPct}%"></span></div>

    <div class="sidekick-stats">
      <article>
        <p>XP atual</p>
        <strong>${mission.xpCurrent}</strong>
      </article>
      <article>
        <p>Meta</p>
        <strong>${mission.xpMeta}</strong>
      </article>
      <article>
        <p>Jogadores ativos</p>
        <strong>${activePlayers}</strong>
      </article>
    </div>

    <div class="sidekick-grid">
      <article class="sidekick-block">
        <p class="eyebrow">Poder ativo</p>
        <h4>${row.isMentor ? "Radar do mentor" : row.archetypeName}</h4>
        <p>${row.isMentor ? "Seu feedback fecha o ciclo de aprendizado da turma." : row.power}</p>
      </article>

      <article class="sidekick-block">
        <p class="eyebrow">Ponto de atencao</p>
        <h4>${row.isMentor ? "Feedback pendente" : "Evitar ruido"}</h4>
        <p>${row.isMentor ? `${pendingFeedback} participante(s) aguardando orientacao nesta semana.` : row.weakness}</p>
      </article>
    </div>

    <div class="sidekick-actions">
      ${
        specialActions.length
          ? specialActions
              .map(
                (item) => `
              <button
                type="button"
                class="ghost-btn small"
                data-flag-action="${item.action}"
                title="${item.hint}"
              >
                ${item.label}
              </button>
            `,
              )
              .join("")
          : `<span class="status-chip">Nenhum atalho pendente agora</span>`
      }
    </div>

    <p class="sidekick-reward">Recompensa da turma: ${mission.reward}</p>
  `;
}

function getPlanWeek(week) {
  return PLANO_JORNADA.find((item) => item.semana === Number(week)) || PLANO_JORNADA[0];
}

function getPlanStatus(row, week) {
  if (!row) return "locked";
  return getViewerWeekStatus(row, week);
}

function buildPlanWeekChip(item, row, options = {}) {
  const status = getPlanStatus(row, item.semana);
  const selected = Number(state.selectedWeek) === item.semana;
  const canSelect = !row?.isMentor && (status === "done" || status === "active");
  const tag = canSelect ? "button" : "article";
  const attrs = canSelect
    ? `type="button" data-select-week="${item.semana}"`
    : `aria-disabled="${status === "done" || status === "active" ? "false" : "true"}"`;
  const compact = options.compact ? " compact" : "";

  return `
    <${tag} class="journey-week-chip ${status} ${selected ? "selected" : ""}${compact}" ${attrs}>
      <span>S${item.semana}</span>
      <strong>${escapeHtml(item.titulo)}</strong>
      <small>${escapeHtml(item.periodo)}</small>
    </${tag}>
  `;
}

function renderJourneyRoadmapCard() {
  const row = state.currentRow;
  if (!els.journeyRoadmapCard) return;

  if (!row || row.isMentor) {
    els.journeyRoadmapCard.classList.add("hidden");
    return;
  }

  const week = state.selectedWeek || getViewerActiveWeek(row);
  const plan = getPlanWeek(week);
  const status = getPlanStatus(row, plan.semana);
  const statusLabel =
    status === "done"
      ? "Concluida"
      : status === "active"
        ? "Em jogo"
        : status === "preview"
          ? "Preview"
          : "Bloqueada";

  els.journeyRoadmapCard.classList.remove("hidden");
  els.journeyRoadmapCard.innerHTML = `
    <div class="journey-roadmap-head">
      <div>
        <p class="eyebrow">Mapa da Jornada</p>
        <h3>Plano macro da temporada</h3>
      </div>
      <span class="status-chip">S${plan.semana}/8 ${statusLabel}</span>
    </div>

    <article class="roadmap-current">
      <span class="roadmap-week-badge">S${plan.semana}</span>
      <div>
        <strong>${escapeHtml(plan.titulo)}</strong>
        <p>${escapeHtml(plan.tema)}</p>
      </div>
    </article>

    <div class="roadmap-track-grid" aria-label="Trilhas paralelas da semana">
      <article class="roadmap-track-card leilao">
        <p class="eyebrow">Trilha Leilão</p>
        <strong>${escapeHtml(plan.trilha_leilao)}</strong>
      </article>
      <article class="roadmap-track-card house-flipping">
        <p class="eyebrow">Trilha House Flipping</p>
        <strong>${escapeHtml(plan.trilha_house_flipping)}</strong>
      </article>
    </div>

    <div class="journey-week-rail">
      ${PLANO_JORNADA.map((item) => buildPlanWeekChip(item, row, { compact: true })).join("")}
    </div>

    <div class="roadmap-meta-grid">
      <article>
        <p class="eyebrow">Objetivo</p>
        <strong>${escapeHtml(plan.objetivo)}</strong>
      </article>
      <article>
        <p class="eyebrow">Entrega da semana</p>
        <strong>${escapeHtml(plan.entrega)}</strong>
      </article>
      <article>
        <p class="eyebrow">Absorcao esperada</p>
        <strong>${escapeHtml(plan.criterio_absorcao)}</strong>
      </article>
    </div>
  `;
}

function renderJourneyMap() {
  const row = state.currentRow;
  if (!row) return;

  els.journeyMap.innerHTML = Array.from({ length: TOTAL_WEEKS }, (_, index) => {
    const week = index + 1;
    const status = getViewerWeekStatus(row, week);
    const selectable = status === "done" || status === "active";
    const leilaoProgress = getDisplayedTrackWeekProgress(row, "leilao", week);
    const flipProgress = getDisplayedTrackWeekProgress(row, "house_flipping", week);
    const mission = state.collectiveMap[week];
    const helper =
      status === "preview"
        ? WEEK_PREVIEWS[week]
        : status === "locked"
          ? "Finalize a semana atual para liberar."
          : mission?.title || `Semana ${week}`;

    return `
      <button
        type="button"
        class="season-node ${status} ${state.selectedWeek === week ? "selected" : ""}"
        data-select-week="${week}"
        ${selectable ? "" : "disabled"}
      >
        <span class="season-index">S${week}</span>
        <strong>${mission?.title || `Semana ${week}`}</strong>
        <div class="season-track-pills ${status === "preview" ? "preview-copy" : ""}">
          <span>L ${leilaoProgress}%</span>
          <span>F ${flipProgress}%</span>
        </div>
        <small class="${status === "preview" ? "preview-copy" : ""}">${helper}</small>
        ${status === "active" ? `<span class="here-pill">voce esta aqui</span>` : ""}
      </button>
    `;
  }).join("");
}

function buildStudyList(items) {
  return `
    <ul class="study-list">
      ${(items || []).map((item) => `<li>${item}</li>`).join("")}
    </ul>
  `;
}

function formatProgressDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
  });
}

function buildResourceGuideRail(resource, track, week, options = {}) {
  const weekData = getTrackWeek(track, week);
  const includeLead = options.includeLead !== false;
  const focusItems = options.focusItems?.length
    ? options.focusItems
    : resource.previewSummary?.length
      ? resource.previewSummary.slice(0, 3)
      : weekData?.shouldMaster?.slice(0, 3) || weekData?.study?.requiredMaterials?.slice(0, 3) || [];
  const proofItems = options.proofItems?.length
    ? options.proofItems
    : weekData?.study?.absorptionTest?.evidence?.slice(0, 2) || weekData?.nextSteps?.slice(0, 2) || [];
  const metaChips = [TRACKS[track]?.title, `S${week}`, resource.kind].filter(Boolean);

  return `
    <aside class="resource-guide-rail">
      ${
        includeLead
          ? `
            <article class="detail-card detail-card-lead resource-lead-card">
              <p class="eyebrow">${resource.source || "Recurso da jornada"}</p>
              <h4>${resource.previewTitle || resource.title}</h4>
              <p>${resource.description}</p>
              <div class="resource-chip-row">
                ${metaChips.map((chip) => `<span class="resource-chip">${chip}</span>`).join("")}
              </div>
            </article>
          `
          : ""
      }

      <article class="detail-card">
        <p class="eyebrow">O que captar</p>
        <h4>Foco desta casa</h4>
        ${buildStudyList(focusItems)}
      </article>

      <article class="detail-card">
        <p class="eyebrow">Antes de fechar</p>
        <h4>Como provar absorcao</h4>
        ${buildStudyList(proofItems)}
      </article>
    </aside>
  `;
}

function buildResourcePreviewLayout({ media, rail, note }) {
  return `
    <div class="resource-preview-grid">
      <div class="resource-preview-main">
        ${
          note
            ? `
              <div class="detail-banner muted resource-embed-note">
                <div>
                  <strong>${note.title}</strong>
                  <small>${note.body}</small>
                </div>
              </div>
            `
            : ""
        }
        ${media}
      </div>
      ${rail}
    </div>
  `;
}

function buildPanelAndreNote(row, week, configuredNote = "") {
  const note = configuredNote || (!row.isMentor ? getFeedbackEntry(row.id, week)?.text : "");
  if (!note) return "";

  return `
    <aside class="panel-andre-note">
      <span>Nota do Mentor</span>
      <p>${note}</p>
    </aside>
  `;
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttribute(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildYoutubeSrcDoc(resource) {
  const videoUrl = `https://www.youtube.com/embed/${resource.youtubeId}?autoplay=1&amp;rel=0`;
  const thumbUrl = `https://img.youtube.com/vi/${resource.youtubeId}/hqdefault.jpg`;

  return `
    <style>
      *{box-sizing:border-box}
      body{margin:0;font-family:Arial,sans-serif;background:#27241f;color:#fff}
      a{display:grid;place-items:center;align-content:center;gap:8px;width:100vw;height:100vh;padding:18px;color:#fff;text-align:center;text-decoration:none;background:linear-gradient(180deg,rgba(39,36,31,.25),rgba(39,36,31,.78)),url('${thumbUrl}') center/cover}
      .play{display:grid;place-items:center;width:42px;height:42px;border-radius:999px;background:#ef9f27;color:#2e2311;font-size:11px;font-weight:700;text-transform:uppercase}
      strong{font-size:15px;line-height:1.2}
      small{max-width:220px;font-size:11px;line-height:1.35;color:rgba(255,255,255,.78)}
    </style>
    <a href="${videoUrl}" aria-label="Carregar video dentro da jornada">
      <span class="play">Play</span>
      <strong>Carregar video</strong>
      <small>${escapeAttribute(resource.title)}</small>
    </a>
  `;
}

function buildPdfPreviewSrc(resource) {
  if (!resource?.href || resource.href === "about:blank") return resource?.href || "about:blank";
  const separator = resource.href.includes("#") ? "&" : "#";
  return `${resource.href}${separator}zoom=125&view=FitH`;
}

function buildPanelResourceMedia(resource, options = {}) {
  if (!resource) {
    return `
      <article class="detail-card">
        <p>Nao consegui carregar este conteudo.</p>
      </article>
    `;
  }

  if (resource.previewType === "youtube") {
    return `
      <div class="resource-player panel-main-piece">
        <iframe
          src="https://www.youtube.com/embed/${resource.youtubeId}?rel=0"
          srcdoc="${escapeAttribute(buildYoutubeSrcDoc(resource))}"
          title="${resource.title}"
          loading="lazy"
          referrerpolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
        ></iframe>
      </div>
    `;
  }

  if (resource.previewType === "pdf") {
    const canOpenModal = options.track && options.week && Number.isFinite(Number(options.index));
    return `
      <div class="resource-pdf-frame panel-main-piece pdf-readable-frame">
        <iframe src="${escapeAttribute(buildPdfPreviewSrc(resource))}" title="${resource.title}" loading="lazy"></iframe>
        <div class="pdf-reader-hint">
          <span>Leitura ampliada</span>
          <small>O painel e so uma previa. Para ler de verdade, abra em tela cheia.</small>
        </div>
        <div class="pdf-reader-actions">
          ${
            canOpenModal
              ? `
                <button
                  type="button"
                  class="ghost-btn small pdf-fullscreen-action"
                  data-open-resource-modal="true"
                  data-track="${escapeAttribute(options.track)}"
                  data-week="${Number(options.week)}"
                  data-resource-index="${Number(options.index)}"
                >
                  Abrir PDF em tela cheia
                </button>
              `
              : ""
          }
          ${
            resource.href && resource.href !== "about:blank"
              ? `
                <a class="ghost-btn small pdf-fullscreen-action" href="${escapeAttribute(resource.href)}" target="_blank" rel="noreferrer">
                  Abrir em nova aba
                </a>
              `
              : ""
          }
        </div>
      </div>
    `;
  }

  return `
    <article class="detail-card panel-main-piece">
      <p class="eyebrow">${resource.source || resource.kind || "Conteudo"}</p>
      <h4>${resource.previewTitle || resource.title}</h4>
      <p>${resource.description}</p>
    </article>
  `;
}

function buildPanelFileRows(resources, track, week) {
  if (!resources?.length) return "<p>Nenhum arquivo configurado para esta casa.</p>";

  return `
    <div class="panel-file-rows">
      ${resources
        .map((resource, index) => {
          const resourceIndex = resource.resourceIndex ?? index;
          const fileContent = `
            <span>
              <small>${resource.kind}</small>
              <strong>${resource.title}</strong>
            </span>
            <em>${resource.actionLabel}</em>
          `;

          if (track && week && canPreviewResource(resource)) {
            return `
              <button
                type="button"
                class="panel-file-row"
                data-open-resource="true"
                data-track="${track}"
                data-week="${week}"
                data-resource-index="${resourceIndex}"
              >
                ${fileContent}
              </button>
            `;
          }

          return `
            <a
              class="panel-file-row"
              href="${resource.href}"
              target="${resource.newTab ? "_blank" : "_self"}"
              rel="${resource.newTab ? "noreferrer" : ""}"
              ${resource.download ? "download" : ""}
            >
              ${fileContent}
            </a>
          `;
        })
        .join("")}
    </div>
  `;
}

function buildPanelFileList(resources, track, week) {
  return `
    <article class="detail-card panel-file-list">
      <p class="eyebrow">Arquivos</p>
      <h4>Material da casa</h4>
      ${buildPanelFileRows(resources, track, week)}
    </article>
  `;
}

function hasNativeMaterialsGuide(guide) {
  return guide?.format === "fichas" && (guide.cards?.length || guide.checklist?.length);
}

function buildNativeMaterialsGuide(guide) {
  if (!hasNativeMaterialsGuide(guide)) return "";

  const cards = guide.cards || [];
  const checklist = guide.checklist || [];

  return `
    <section class="native-material panel-main-piece" aria-label="Resumo guiado da casa 04">
      <article class="native-material-head">
        <p class="eyebrow">Carta da casa 04</p>
        <h4>${escapeHtml(guide.title || "Resumo guiado")}</h4>
        ${guide.description ? `<p>${escapeHtml(guide.description)}</p>` : ""}
      </article>

      ${
        cards.length
          ? `
            <div class="native-material-cards">
              ${cards
                .map(
                  (card, index) => `
                    <article class="native-material-card">
                      <span class="native-material-index">${String(index + 1).padStart(2, "0")}</span>
                      <h4>${escapeHtml(card.title)}</h4>
                      <p>${escapeHtml(card.text)}</p>
                      ${
                        card.example
                          ? `
                            <div class="native-material-note example">
                              <span>Na pratica</span>
                              <p>${escapeHtml(card.example)}</p>
                            </div>
                          `
                          : ""
                      }
                      ${
                        card.alert
                          ? `
                            <div class="native-material-note alert">
                              <span>Armadilha</span>
                              <p>${escapeHtml(card.alert)}</p>
                            </div>
                          `
                          : ""
                      }
                    </article>
                  `,
                )
                .join("")}
            </div>
          `
          : ""
      }

      ${
        checklist.length
          ? `
            <article class="native-material-check">
              <p class="eyebrow">Portao da proxima casa</p>
              <h4>Confirme antes de mover o pino</h4>
              <ul>
                ${checklist.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
              </ul>
            </article>
          `
          : ""
      }
    </section>
  `;
}

function canPreviewResource(resource) {
  return ["guide", "youtube", "pdf", "article"].includes(resource.previewType);
}

function getIndexedStudyResources(study) {
  return (study?.resources || []).map((resource, index) => ({
    ...resource,
    resourceIndex: index,
  }));
}

function getGuideStudyResources(study) {
  return getIndexedStudyResources(study).filter((resource) => resource.previewType === "guide");
}

function getExternalStudyResources(study) {
  return getIndexedStudyResources(study).filter((resource) => resource.previewType !== "guide");
}

function getFeaturedLessonResource(study) {
  const priority = {
    youtube: 0,
    pdf: 1,
    article: 2,
    guide: 3,
  };

  return (
    getExternalStudyResources(study)
      .filter((resource) => canPreviewResource(resource))
      .sort((left, right) => {
        const leftScore = priority[left.previewType] ?? 99;
        const rightScore = priority[right.previewType] ?? 99;
        if (leftScore !== rightScore) return leftScore - rightScore;
        return (left.resourceIndex ?? 0) - (right.resourceIndex ?? 0);
    })[0] || null
  );
}

function getLessonVideoResource(study) {
  return getExternalStudyResources(study).find((resource) => resource.previewType === "youtube") || PLACEHOLDER_LESSON_VIDEO;
}

function getPrimaryPdfResource(study) {
  return getExternalStudyResources(study).find((resource) => resource.previewType === "pdf") || PLACEHOLDER_PDF_RESOURCE;
}

function getResourceByIndex(track, week, index) {
  return getTrackWeek(track, week)?.study?.resources?.[index] || null;
}

function getResourceStep(resource) {
  if (!resource) return "materials";
  return resource.previewType === "youtube" ? "lesson" : "materials";
}

function getActiveBoardResource(track, week) {
  if (!state.resourceContext) return null;
  if (state.resourceContext.track !== track || Number(state.resourceContext.week) !== Number(week)) return null;
  return getResourceByIndex(track, week, state.resourceContext.index);
}

function buildResourceCards(resources, options = {}) {
  if (!resources?.length) return "";
  const { track = "", week = 0 } = options;

  return `
    <div class="resource-list">
      ${resources
        .map(
          (resource, index) => {
            const resourceIndex = resource.resourceIndex ?? index;
            if (track && week && canPreviewResource(resource)) {
              return `
                <button
                  type="button"
                  class="resource-card resource-card-button"
                  data-open-resource="true"
                  data-track="${track}"
                  data-week="${week}"
                  data-resource-index="${resourceIndex}"
                >
                  <span class="resource-kind">${resource.kind}</span>
                  <strong>${resource.title}</strong>
                  <small>${resource.description}</small>
                  <span class="resource-cta">${resource.actionLabel}</span>
                </button>
              `;
            }

            return `
              <a
                class="resource-card"
                href="${resource.href}"
                target="${resource.newTab ? "_blank" : "_self"}"
                rel="${resource.newTab ? "noreferrer" : ""}"
                ${resource.download ? "download" : ""}
              >
                <span class="resource-kind">${resource.kind}</span>
                <strong>${resource.title}</strong>
                <small>${resource.description}</small>
                <span class="resource-cta">${resource.actionLabel}</span>
              </a>
            `;
          },
        )
        .join("")}
    </div>
  `;
}

function buildBoardStepButton(step, row) {
  const selected = state.boardPanelOpen && state.selectedBoardStep === step.id;
  const locked = step.visualTone === "locked";
  const longLabel = step.label.length > LONG_BOARD_LABEL_LENGTH || step.label.includes(" ");
  const hasPlayerToken = Boolean(row && !row.isMentor && step.recommended);
  const showTurnBadge = Boolean(step.recommended && !step.done && !locked);
  const routeLabel =
    step.number === 1
      ? `<span class="board-lane-label board-lane-start">Largada</span>`
      : step.number === 10
        ? `<span class="board-lane-label board-lane-finish">Chegada</span>`
        : "";
  const ariaState = step.done
    ? "feita"
    : step.recommended
      ? "aqui"
      : step.visualTone === "next"
        ? "proxima"
        : step.visualTone === "locked"
          ? "bloqueada"
          : "abrir";

  return `
    <div class="board-slot slot-${step.number} trail-${step.visualTone}">
      <button
        type="button"
        class="board-step ${step.visualTone} ${step.recommended ? "current" : ""} ${selected ? "selected" : ""}"
        ${locked ? "disabled" : `data-select-step="${step.id}"`}
        aria-pressed="${selected ? "true" : "false"}"
        aria-label="Casa ${String(step.number).padStart(2, "0")}, ${step.label}, ${ariaState}. ${step.helper}"
      >
        ${routeLabel}
        ${
          hasPlayerToken
            ? `
              <span class="board-player-token" aria-label="Seu pino esta aqui">
                <img src="${escapeAttribute(row.avatar_path)}" alt="" />
                <em>Voce</em>
              </span>
            `
            : ""
        }
        ${showTurnBadge ? `<span class="board-turn-badge">Jogue aqui</span>` : ""}
        <span class="board-step-number">${String(step.number).padStart(2, "0")}</span>
        <span class="board-step-icon">${getBoardStepIcon(step.id)}</span>
        <strong class="board-step-label ${longLabel ? "board-step-label-long" : ""}">${step.label}</strong>
      </button>
    </div>
  `;
}

function buildBoardPlayerIdentity(row, nextStep) {
  if (!row || row.isMentor) return "";

  return `
    <aside class="board-player-identity" style="--player-color:${row.colors.primary}; --player-bg:${row.colors.background}; --player-text:${row.colors.text};">
      <img src="${escapeAttribute(row.avatar_path)}" alt="" />
      <span>
        <small>Seu pino</small>
        <strong>${escapeHtml(row.display_name)}</strong>
      </span>
      <em>Casa ${String(nextStep.number).padStart(2, "0")}</em>
    </aside>
  `;
}

function buildWeekCeremonyOverlay() {
  const ceremony = state.weekCeremony;
  if (!ceremony) return "";

  const advanceLabel = ceremony.nextWeek ? `Avançar para S${ceremony.nextWeek}` : "Fechar temporada";

  return `
    <div class="week-ceremony-overlay" role="dialog" aria-modal="true" aria-label="Cerimônia de fim de semana">
      <article class="week-ceremony-card">
        <button
          type="button"
          class="week-ceremony-close"
          data-close-week-ceremony="true"
          aria-label="Fechar cerimônia"
        >
          ×
        </button>
        <p class="week-ceremony-kicker">Semana ${ceremony.week} concluída</p>
        <div class="week-ceremony-xp">
          <strong>${ceremony.xp}</strong>
          <span>XP ganhos na semana</span>
        </div>
        <p class="week-ceremony-title">${escapeHtml(ceremony.title)}</p>
        <blockquote>${escapeHtml(ceremony.quote)}</blockquote>
        <button type="button" class="week-ceremony-advance" data-advance-week-ceremony="true">
          ${advanceLabel}
        </button>
      </article>
    </div>
  `;
}

function buildWeekIntroOverlay(row, week, nextStep) {
  if (!state.weekIntroOpen || !row || row.isMentor) return "";

  const trackData = TRACKS[state.selectedBoardTrack] || TRACKS[TRACK_ORDER[0]];
  const weekData = getTrackWeek(trackData.id, week);
  const mission = COLLECTIVE_MISSIONS[week];

  return `
    <div class="week-intro-overlay" role="dialog" aria-modal="true" aria-label="Missao da semana">
      <article class="week-intro-card">
        <p class="week-intro-kicker">Semana ${week} · sua missao</p>
        <h3>${escapeHtml(weekData?.title || mission?.title || `Semana ${week}`)}</h3>
        <p>${escapeHtml(weekData?.focus || "Complete as casas do tabuleiro para avancar na jornada.")}</p>
        <div class="week-intro-xp">
          <strong>${mission?.xpMeta || 240}</strong>
          <span>XP coletivos em jogo</span>
        </div>
        <div class="week-intro-next">
          <img src="${escapeAttribute(row.avatar_path)}" alt="" />
          <span>Primeiro movimento: casa ${String(nextStep.number).padStart(2, "0")} · ${escapeHtml(nextStep.label)}</span>
        </div>
        <button type="button" class="week-intro-primary" data-start-week-intro="true">
          Iniciar semana ${week}
        </button>
        <button type="button" class="week-intro-skip" data-skip-week-intro="true">
          Ja conheco o jogo, entrar direto
        </button>
      </article>
    </div>
  `;
}

function buildBoardContentHub(track, week, study, selectedStepId) {
  const featuredLessonResource = getFeaturedLessonResource(study);
  const externalResources = getExternalStudyResources(study);
  const stepNumbers = BOARD_STEP_META.reduce((map, step) => ({ ...map, [step.id]: step.number }), {});
  const lessonHint = featuredLessonResource
    ? `${featuredLessonResource.kind} principal`
    : "Guia principal";
  const materialsHint = externalResources.length
    ? `${externalResources.length} arquivos reais`
    : "Guias e anexos";

  const cards = [
    {
      id: "lesson",
      title: "Aula",
      description: lessonHint,
    },
    {
      id: "materials",
      title: "Fichas",
      description: materialsHint,
    },
    {
      id: "case",
      title: "Caso real",
      description: "Caso e entrega",
    },
    {
      id: "quiz",
      title: "Quiz",
      description: "Teste na mesa",
    },
  ];

  return `
    <div class="content-hub">
      <div class="content-hub-head">
        <div>
          <p class="eyebrow">Mesa fixa</p>
          <h4>Atalhos que nao mudam de lugar</h4>
        </div>
        ${
          featuredLessonResource
            ? `
              <button
                type="button"
                class="ghost-btn small"
                data-open-resource="true"
                data-track="${track}"
                data-week="${week}"
                data-resource-index="${featuredLessonResource.resourceIndex}"
              >
                Abrir principal
              </button>
            `
            : ""
        }
      </div>

      <div class="content-hub-grid">
        ${cards
          .map(
            (card) => `
              <button
                type="button"
                class="content-hub-card ${selectedStepId === card.id ? "active" : ""}"
                data-select-step="${card.id}"
              >
                <span class="content-hub-kicker">Casa ${String(stepNumbers[card.id]).padStart(2, "0")}</span>
                <strong>${card.title}</strong>
                <small>${card.description}</small>
              </button>
            `,
          )
          .join("")}
      </div>
    </div>
  `;
}

function buildBoardTabs(row, week) {
  return TRACK_ORDER.map((track) => {
    const progress = getDisplayedTrackWeekProgress(row, track, week);
    const label = TRACKS[track].title;
    const active = state.selectedBoardTrack === track ? "active" : "";
    return `
      <button
        type="button"
        class="track-tab ${active}"
        data-select-track="${track}"
      >
        <span>${label}</span>
        <strong>${progress}%</strong>
      </button>
    `;
  }).join("");
}

function buildPanelProgressFooter(row, week) {
  return `
    <footer class="panel-progress-footer" aria-label="Progresso por trilha">
      <p class="eyebrow">Progresso das trilhas</p>
      ${TRACK_ORDER.map((track) => {
        const progress = getDisplayedTrackWeekProgress(row, track, week);
        return `
          <div class="panel-progress-row">
            <span>${TRACKS[track].title}</span>
            <strong>${progress}%</strong>
            <div class="panel-progress-track" aria-hidden="true">
              <i style="width:${progress}%"></i>
            </div>
          </div>
        `;
      }).join("")}
    </footer>
  `;
}

function buildBoardHero(row, track, week, weekStatus, boardSteps, trackProgress, weekXp) {
  const trackWeek = getTrackWeek(track, week);
  const nextStep = boardSteps.find((step) => step.recommended) || boardSteps.find((step) => !step.done) || boardSteps[0];
  const streak = row.metrics?.streak ?? row.streak ?? 0;
  const statusLabel =
    weekStatus === "done"
      ? "Semana concluida"
      : weekStatus === "active"
        ? "Semana em jogo"
        : weekStatus === "preview"
          ? "Preview"
          : "Bloqueada";

  return `
    <article class="board-hero">
      <div class="board-hero-ring" style="--board-progress:${trackProgress}">
        <div class="board-hero-ring-inner">
          <strong>${trackProgress}%</strong>
          <span>na trilha</span>
        </div>
      </div>

      <div class="board-hero-copy">
        <p class="eyebrow">Semana ${week} em jogo</p>
        <h4>${trackWeek.title}</h4>
        <p>${trackWeek.focus}</p>

        <div class="board-hero-badges">
          <span class="board-hero-badge">${TRACKS[track].title}</span>
          <span class="board-hero-badge">${statusLabel}</span>
          <span class="board-hero-badge">Proxima casa: ${nextStep.label}</span>
        </div>
      </div>

      <div class="board-hero-player">
        <div class="board-hero-user">
          <img src="${row.avatar_path}" alt="Avatar de ${row.display_name}" />
          <div>
            <p class="eyebrow">Jogador ativo</p>
            <strong>${row.display_name}</strong>
            <small>${row.archetypeName}</small>
          </div>
        </div>

        <div class="board-hero-stats">
          <span>${row.isMentor ? "Modo leitura" : `${weekXp} XP na semana`}</span>
          <span>streak ${streak}</span>
        </div>
      </div>
    </article>
  `;
}

function buildContentAction(item, canEdit, track, week, actionLabel = "Marcar como li/assisti") {
  if (item.contentDone) {
    const seenAt = formatProgressDate(item.contentAt);
    return `
      <div class="detail-banner success">
        <div>
          <strong>Conteudo marcado como visto.</strong>
          <small>${seenAt ? `Marcado em ${seenAt}.` : "Pronto para seguir para estudo, pratica e quiz."}</small>
        </div>
        <button type="button" class="ghost-btn small" disabled>Concluido</button>
      </div>
    `;
  }

  if (!canEdit) {
    return `
      <div class="detail-banner muted">
        <div>
          <strong>Conteudo ainda nao marcado.</strong>
          <small>Entre como participante e marque quando terminar de ler ou assistir.</small>
        </div>
        <button type="button" class="ghost-btn small" disabled>Aguardando</button>
      </div>
    `;
  }

  return `
    <div class="detail-banner">
      <div>
        <strong>Marque quando terminar de consumir o conteudo.</strong>
        <small>Esse passo libera o estudo concluido da trilha.</small>
      </div>
      <button
        type="button"
        class="ghost-btn small"
        data-mark-content="true"
        data-track="${track}"
        data-week="${week}"
      >
        ${escapeHtml(actionLabel)}
      </button>
    </div>
  `;
}

function buildTaskToggle(item, track, week, taskKey, canEdit, helperText) {
  const meta = TASK_META[taskKey];
  const done = item[taskKey];
  const blocked = taskKey === "studyDone" && !item.contentDone;

  if (!canEdit) {
    return `
      <div class="detail-action-card ${done ? "done" : "muted"}">
        <span class="detail-action-tag">${done ? "Marcado" : "Leitura"}</span>
        <strong>${meta.label}</strong>
        <small>${done ? "Ja registrado nesta semana." : helperText}</small>
      </div>
    `;
  }

  return `
    <button
      type="button"
      class="detail-action-card ${done ? "done" : ""}"
      data-toggle-task="true"
      data-track="${track}"
      data-week="${week}"
      data-task="${taskKey}"
      data-task-value="${done ? "false" : "true"}"
      ${blocked ? "disabled" : ""}
    >
      <span class="detail-action-tag">${done ? "Concluido" : "Acao"}</span>
      <strong>${meta.label}</strong>
      <small>${blocked ? "Primeiro marque o conteudo como visto." : helperText}</small>
    </button>
  `;
}

function buildEmbeddedViewer(track, week, section, title) {
  const weekData = getTrackWeek(track, week);
  const study = weekData.study;
  let heading = title;
  let body = "";

  if (section === "overview") {
    heading = "Leitura orientadora";
    body = `
      <p>${study.lesson}</p>
      <p class="detail-note">${TRACKS[track].title} nesta semana pede clareza antes de velocidade.</p>
      ${buildStudyList(weekData.shouldMaster)}
    `;
  }

  if (section === "materials") {
    heading = "Tudo o que precisa abrir";
    body = `
      ${buildStudyList(study.requiredMaterials)}
      ${buildResourceCards(study.resources || [], { track, week })}
    `;
  }

  if (section === "summary") {
    heading = "Resumo para consolidar";
    body = `
      ${buildStudyList(study.summary)}
    `;
  }

  if (section === "case") {
    heading = "Aplicacao guiada";
    body = `
      <p>${study.caseStudy.scenario}</p>
      <p class="detail-note">${study.caseStudy.deliverable}</p>
      ${buildStudyList(study.caseStudy.checkpoints)}
    `;
  }

  if (section === "test") {
    heading = "Checklist de absorcao";
    body = `
      <p>${study.absorptionTest.prompt}</p>
      ${buildStudyList(study.absorptionTest.evidence)}
      <p class="detail-note">${study.absorptionTest.success}</p>
    `;
  }

  return `
    <div class="detail-embed detail-embed-inline">
      <div class="detail-embed-inner">
        <p class="eyebrow">${title}</p>
        <h4>${heading}</h4>
        ${body}
      </div>
    </div>
  `;
}

function buildResourcePreview(resource, track, week) {
  if (!resource) {
    return `
      <div class="detail-card">
        <p>Nao consegui carregar este recurso.</p>
      </div>
    `;
  }

  if (resource.previewType === "guide") {
    return buildEmbeddedViewer(track, week, resource.section || "overview", resource.title);
  }

  if (resource.previewType === "youtube") {
    return buildResourcePreviewLayout({
      note: {
        title: "O video abre aqui na jornada.",
        body: "Se o player nao carregar no seu navegador, siga com o guia ao lado e use o link original.",
      },
      media: `
        <div class="resource-player">
          <iframe
            src="https://www.youtube-nocookie.com/embed/${resource.youtubeId}"
            title="${resource.title}"
            loading="lazy"
            referrerpolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
          ></iframe>
        </div>
      `,
      rail: buildResourceGuideRail(resource, track, week),
    });
  }

  if (resource.previewType === "pdf") {
    return buildResourcePreviewLayout({
      note: {
        title: "O PDF abre dentro da jornada.",
        body: "Se a pre-visualizacao ficar em branco ou cinza, use o link original sem perder o foco de estudo.",
      },
      media: `
        <div class="resource-pdf-frame">
          <iframe src="${resource.href}" title="${resource.title}" loading="lazy"></iframe>
        </div>
      `,
      rail: buildResourceGuideRail(resource, track, week),
    });
  }

  if (resource.previewType === "article") {
    const articleWeek = getTrackWeek(track, week);
    return buildResourcePreviewLayout({
      media: `
        <div class="detail-stack">
          <article class="detail-card detail-card-lead">
            <p class="eyebrow">${resource.source || "Fonte publica"}</p>
            <h4>${resource.previewTitle || resource.title}</h4>
            <p>${resource.description}</p>
          </article>
          ${
            resource.previewSummary?.length
              ? `
                <article class="detail-card">
                  <p class="eyebrow">Leitura guiada</p>
                  <h4>Por que este recurso entra na jornada</h4>
                  ${buildStudyList(resource.previewSummary)}
                </article>
              `
              : ""
          }
        </div>
      `,
      rail: buildResourceGuideRail(resource, track, week, {
        includeLead: false,
        focusItems: articleWeek?.shouldMaster?.slice(0, 3) || articleWeek?.study?.requiredMaterials?.slice(0, 3) || [],
      }),
    });
  }

  return `
    <div class="detail-card">
      <p>${resource.description}</p>
    </div>
  `;
}

function renderResourceViewer() {
  const context = state.modalResourceContext;
  if (!context) return;

  const resource = getResourceByIndex(context.track, context.week, context.index);
  if (!resource) return;
  const metaParts = [resource.kind];
  if (resource.source) metaParts.push(resource.source);
  if (TRACKS[context.track]?.title) metaParts.push(`${TRACKS[context.track].title} S${context.week}`);

  els.resourceTitle.textContent = resource.title;
  els.resourceBody.innerHTML = buildResourcePreview(resource, context.track, context.week);
  els.resourceMeta.textContent = metaParts.join(" | ");

  if (resource.href) {
    els.resourceOriginLink.classList.remove("hidden");
    els.resourceOriginLink.href = resource.href;
    if (resource.download) {
      els.resourceOriginLink.textContent = "Baixar arquivo";
    } else if (resource.previewType === "youtube") {
      els.resourceOriginLink.textContent = "Abrir no YouTube";
    } else if (resource.previewType === "pdf") {
      els.resourceOriginLink.textContent = "Abrir PDF original";
    } else if (resource.previewType === "guide") {
      els.resourceOriginLink.textContent = "Abrir guia focado";
    } else {
      els.resourceOriginLink.textContent = "Abrir artigo";
    }
  } else {
    els.resourceOriginLink.classList.add("hidden");
    els.resourceOriginLink.removeAttribute("href");
  }
}

function openResourceViewer(track, week, index) {
  const normalizedTrack = track;
  const normalizedWeek = Number(week);
  const normalizedIndex = Number(index);
  const resource = getResourceByIndex(normalizedTrack, normalizedWeek, normalizedIndex);
  if (!resource) return;

  state.selectedWeek = normalizedWeek;
  state.selectedBoardTrack = normalizedTrack;
  state.selectedBoardStep = getResourceStep(resource);
  state.resourceContext = {
    track: normalizedTrack,
    week: normalizedWeek,
    index: normalizedIndex,
  };
  state.boardPanelOpen = true;
  render();
}

function closeResourceViewer() {
  state.modalResourceContext = null;
  if (els.resourceModal.open) {
    els.resourceModal.close();
  }
}

function openResourceDialog(track, week, index) {
  const normalizedTrack = track;
  const normalizedWeek = Number(week);
  const normalizedIndex = Number(index);
  const resource = getResourceByIndex(normalizedTrack, normalizedWeek, normalizedIndex);
  if (!resource) return;

  state.modalResourceContext = {
    track: normalizedTrack,
    week: normalizedWeek,
    index: normalizedIndex,
  };
  renderResourceViewer();
  if (!els.resourceModal.open) {
    els.resourceModal.showModal();
  }
}

function buildInlineQuiz(row, track, week, weekStatus, andreNote = "") {
  const weekData = getTrackWeek(track, week);
  const item = getProgressItem(row.progress, track, week);
  const canTakeQuiz = !row.isMentor && (weekStatus === "active" || weekStatus === "done");
  const inlineStatus =
    state.inlineQuizStatus &&
    state.inlineQuizStatus.track === track &&
    state.inlineQuizStatus.week === week
      ? state.inlineQuizStatus.message
      : item.quizScore
        ? item.quizScore >= QUIZ_PASSING_SCORE
          ? `Ultima nota ${item.quizScore}. Aprovado.`
          : `Ultima nota ${item.quizScore}. Vale revisar e tentar de novo.`
        : "Sem quiz enviado nesta semana.";

  return `
    <div class="detail-stack panel-quiz">
      ${
        weekData.quizMeta
          ? `
            <article class="detail-card detail-card-lead">
              <p class="eyebrow">Quiz</p>
              <h4>${weekData.quizMeta.title}</h4>
              <p>${weekData.quizMeta.description}</p>
            </article>
          `
          : ""
      }
      ${andreNote}
      <form class="inline-quiz-form" data-quiz-form="true" data-track="${track}" data-week="${week}">
        ${weekData.quiz
          .map(
            (question, index) => `
            <fieldset ${canTakeQuiz ? "" : "disabled"}>
              <legend>${index + 1}. ${question.question}</legend>
              ${question.options
                .map(
                  (option, optionIndex) => `
                  <label class="option" data-correct="${optionIndex === question.answer ? "true" : "false"}">
                    <input type="radio" name="q${index}" value="${optionIndex}" required />
                    <span class="option-copy">
                      <span>${option}</span>
                      <small class="option-feedback">
                        ${
                          optionIndex === question.answer
                            ? "Correto. Esta e a logica que precisa ficar consolidada."
                            : "Ainda nao. Revise a casa anterior antes de enviar."
                        }
                      </small>
                    </span>
                  </label>
                `,
                )
                .join("")}
            </fieldset>
          `,
          )
          .join("")}

        <div class="inline-quiz-footer">
          <button type="submit" ${canTakeQuiz ? "" : "disabled"}>
            ${item.quizScore ? "Refazer quiz" : "Enviar quiz"}
          </button>
          <p>${inlineStatus}</p>
        </div>
      </form>
    </div>
  `;
}

function buildUnlockPanel(row, week) {
  const mission = state.collectiveMap[week];
  const nextWeek = week < TOTAL_WEEKS ? week + 1 : null;
  const nextPreview = nextWeek ? WEEK_PREVIEWS[nextWeek] : "Temporada encerrada.";
  const canStartCeremony = !row.isMentor && isWeekComplete(row, week);
  const trackCards = TRACK_ORDER.map((track) => {
    const progress = getDisplayedTrackWeekProgress(row, track, week);
    const complete = row.isMentor ? progress >= 100 : isWeekCompleteForTrack(row, track, week);

    return `
      <article class="detail-card ${complete ? "detail-card-done" : ""}">
        <p class="eyebrow">${TRACKS[track].title}</p>
        <h4>${complete ? "Trilha fechada" : `${progress}% concluido`}</h4>
        <p>${
          complete
            ? "Estudo, pratica, quiz e consolidacao ja passaram o corte."
            : "Esta trilha ainda precisa fechar os blocos obrigatorios."
        }</p>
      </article>
    `;
  }).join("");

  const releaseMessage = !nextWeek
    ? "Temporada concluida."
    : row.isMentor
      ? `Semana ${nextWeek} abre quando a turma fechar as duas trilhas atuais.`
      : weekIsUnlocked(row, nextWeek)
        ? `Semana ${nextWeek} ja esta liberada.`
        : `Semana ${nextWeek} libera quando as duas trilhas desta semana forem fechadas.`;

  return `
    <div class="detail-stack">
      <div class="detail-grid">
        ${trackCards}
      </div>

      <div class="detail-banner">
        <div>
          <strong>${releaseMessage}</strong>
          <small>${nextPreview}</small>
        </div>
        ${
          canStartCeremony
            ? `<button type="button" class="week-ceremony-panel-trigger" data-start-week-ceremony="true" data-week="${week}">Concluir semana</button>`
            : `<span class="status-chip">${mission?.reward || "Sem recompensa configurada"}</span>`
        }
      </div>
    </div>
  `;
}

function buildBoardDetail(row, track, week, weekStatus, boardSteps) {
  const weekData = getTrackWeek(track, week);
  const item = getProgressItem(row.progress, track, week);
  const canEdit = weekStatus === "active" && !row.isMentor;
  const selectedStep = boardSteps.find((step) => step.id === state.selectedBoardStep) || boardSteps[0];
  const panelResource = getActiveBoardResource(track, week);
  const study = weekData.study;
  const externalResources = getExternalStudyResources(study);
  const lessonVideoResource = getLessonVideoResource(study);
  const primaryPdfResource = getPrimaryPdfResource(study);

  const andreNote = buildPanelAndreNote(row, week, study.andreNotes?.[selectedStep.id] || "");
  let body = "";

  switch (selectedStep.id) {
    case "start":
      body = `
        <div class="detail-stack">
          <article class="detail-card detail-card-lead">
            <p class="eyebrow">${TRACKS[track].title}</p>
            <h4>${weekData.title}</h4>
            <p>${weekData.focus}</p>
          </article>

          <div class="detail-grid">
            <article class="detail-card">
              <p class="eyebrow">Preview da semana</p>
              <h4>${COLLECTIVE_MISSIONS[week].title}</h4>
              <p>${WEEK_PREVIEWS[week]}</p>
            </article>

            <article class="detail-card">
              <p class="eyebrow">Como usar</p>
              <h4>Jogue casa por casa</h4>
              <p>Clique no objetivo, abra o conteudo na propria app, faca o quiz e feche a consolidacao.</p>
            </article>
          </div>
        </div>
      `;
      break;
    case "objective":
      body = `
        <div class="detail-stack">
          <article class="detail-card detail-card-lead">
            <p class="eyebrow">Objetivo da semana</p>
            <h4>${weekData.title}</h4>
            <p>${weekData.focus}</p>
          </article>

          <div class="detail-grid">
            <article class="detail-card">
              <p class="eyebrow">Deveria dominar</p>
              <h4>Checklist da absorcao</h4>
              ${buildStudyList(weekData.shouldMaster)}
            </article>

            <article class="detail-card">
              <p class="eyebrow">Proximos passos</p>
              <h4>O que precisa ficar encaminhado</h4>
              ${buildStudyList(weekData.nextSteps)}
            </article>
          </div>
        </div>
      `;
      break;
    case "lesson":
      {
        const activeLessonResource = panelResource?.previewType === "youtube" ? panelResource : lessonVideoResource;
      body = `
        <div class="detail-stack panel-flow panel-flow-video">
          ${
            activeLessonResource
              ? buildPanelResourceMedia(activeLessonResource, {
                  track,
                  week,
                  index: activeLessonResource.resourceIndex,
                })
              : buildEmbeddedViewer(track, week, "overview", `Guia da semana ${week}`)
          }
          ${andreNote}
          ${buildContentAction(item, canEdit, track, week)}
        </div>
      `;
      }
      break;
    case "materials":
      {
        const activePdfResource = panelResource?.previewType === "pdf" ? panelResource : primaryPdfResource;
        const materialResources = externalResources.filter((resource) => resource.previewType !== "youtube");
        const fileResources = materialResources.length ? materialResources : [activePdfResource];
        const nativeGuide = study.materialsGuide;

      body = hasNativeMaterialsGuide(nativeGuide)
        ? `
          <div class="detail-stack panel-flow panel-flow-materials">
            ${buildNativeMaterialsGuide(nativeGuide)}
            ${andreNote}
            ${buildContentAction(item, canEdit, track, week, nativeGuide.actionLabel)}
            ${buildPanelFileList(fileResources, track, week)}
          </div>
        `
        : `
          <div class="detail-stack panel-flow panel-flow-pdf">
            ${buildPanelResourceMedia(activePdfResource, {
              track,
              week,
              index: activePdfResource?.resourceIndex,
            })}
            ${andreNote}
            ${buildPanelFileList(fileResources, track, week)}
          </div>
        `;
      }
      break;
    case "case":
      body = `
        <div class="detail-stack panel-flow panel-flow-text">
          ${andreNote}
          <article class="detail-card">
            <p class="eyebrow">Caso real</p>
            <h4>${study.caseStudy.title || "Cenario da semana"}</h4>
            <p>${study.caseStudy.scenario}</p>
          </article>

          <article class="detail-card">
            <p class="eyebrow">Entrega</p>
            <h4>O que voce precisa provar</h4>
            <p>${study.caseStudy.deliverable}</p>
            ${buildStudyList(study.caseStudy.checkpoints)}
          </article>

          ${buildContentAction(item, canEdit, track, week)}
        </div>
      `;
      break;
    case "study":
      body = `
        <div class="detail-stack panel-flow panel-flow-text">
          ${andreNote}
          <article class="detail-card">
            <p class="eyebrow">Resumo</p>
            <h4>O que precisa ficar claro</h4>
            ${buildStudyList(study.summary)}
          </article>

          <article class="detail-card">
            <p class="eyebrow">Absorcao</p>
            <h4>Como voce prova que absorveu</h4>
            <p>${study.absorptionTest.prompt}</p>
            ${buildStudyList(study.absorptionTest.evidence)}
          </article>

          <div class="detail-actions-grid">
            ${buildTaskToggle(
              item,
              track,
              week,
              "studyDone",
              canEdit,
              "Use esta acao quando o conteudo ja estiver realmente absorvido.",
            )}
          </div>
        </div>
      `;
      break;
    case "practice":
      body = `
        <div class="detail-stack">
          <div class="detail-grid">
            <article class="detail-card">
              <p class="eyebrow">Aplicacao</p>
              <h4>Entrega pratica</h4>
              <p>${study.caseStudy.deliverable}</p>
              ${buildStudyList(study.caseStudy.checkpoints)}
            </article>

            <article class="detail-card">
              <p class="eyebrow">Dica da arena</p>
              <h4>O que vale como evidencia</h4>
              <p>Planilha preenchida, checklist, parecer curto ou decisao justificada com numeros e risco.</p>
            </article>
          </div>

          <div class="detail-actions-grid">
            ${buildTaskToggle(
              item,
              track,
              week,
              "practiceDone",
              canEdit,
              "Marque depois de aplicar o metodo em um caso real ou simulado.",
            )}
          </div>
        </div>
      `;
      break;
    case "quiz":
      body = buildInlineQuiz(row, track, week, weekStatus, andreNote);
      break;
    case "consolidation":
      body = `
        <div class="detail-stack">
          <div class="detail-grid">
            <article class="detail-card">
              <p class="eyebrow">Consolidar</p>
              <h4>O que deve continuar claro</h4>
              ${buildStudyList(weekData.shouldMaster)}
            </article>

            <article class="detail-card">
              <p class="eyebrow">Passo seguinte</p>
              <h4>O que deveria estar encaminhado</h4>
              ${buildStudyList(weekData.nextSteps)}
              <p class="detail-note">${study.absorptionTest.success}</p>
            </article>
          </div>

          <div class="detail-actions-grid">
            ${buildTaskToggle(
              item,
              track,
              week,
              "consolidationDone",
              canEdit,
              "Marque quando voce sentir que a semana ficou organizada e reutilizavel.",
            )}
          </div>
        </div>
      `;
      break;
    case "unlock":
      body = buildUnlockPanel(row, week);
      break;
    default:
      break;
  }

  return `
    <div class="board-console board-console-${selectedStep.id}" data-casa="${selectedStep.number}">
      <div class="board-detail-head">
        <h3>Casa ${selectedStep.number} - ${selectedStep.label}</h3>
        <button type="button" class="board-detail-close" data-close-board-panel="true" aria-label="Fechar painel lateral">×</button>
      </div>

      <div class="board-console-screen">
        <div class="board-console-scroll">
          ${body}
        </div>
      </div>

      ${buildPanelProgressFooter(row, week)}
    </div>
  `;
}

function renderWeekDetail() {
  const row = state.currentRow;
  if (!row) return;

  const week = state.selectedWeek;
  const weekStatus = getViewerWeekStatus(row, week);
  const track = state.selectedBoardTrack;
  const trackProgress = getDisplayedTrackWeekProgress(row, track, week);

  if (weekStatus === "preview" || weekStatus === "locked") {
    const lockReason =
      row.display_name === "Leticia" && week >= 5 && !row.flags.financialModuleDone
        ? "Para Leticia, semanas 5+ so liberam depois do modulo financeiro."
        : "Finalize a semana atual com tarefas e quiz para liberar a proxima.";

    els.weekDetailCard.innerHTML = `
      <div class="board-preview">
        <div class="board-detail-head">
          <div>
            <p class="eyebrow">Semana ${week}</p>
            <h3>${COLLECTIVE_MISSIONS[week].title}</h3>
            <p>${weekStatus === "preview" ? "Preview nebuloso da proxima etapa." : "Semana ainda bloqueada."}</p>
          </div>
          <span class="status-chip">${weekStatus === "preview" ? "Preview" : "Bloqueada"}</span>
        </div>

        <div class="week-preview">
          <p>${WEEK_PREVIEWS[week]}</p>
          <p class="preview-copy">${lockReason}</p>
        </div>
      </div>
    `;
    return;
  }

  const boardSteps = buildBoardSteps(row, track, week);
  const nextStep = boardSteps.find((step) => step.recommended) || boardSteps.find((step) => !step.done) || boardSteps[0];
  const completedCount = boardSteps.filter((step) => step.done).length;
  const panelOpen = state.boardPanelOpen;

  els.weekDetailCard.innerHTML = `
    <div class="board-shell ${panelOpen ? "panel-open" : ""}">
      <div class="board-stage-wrap">
        <section class="board-stage">
          <div class="board-surface">
            <div class="board-surface-top">
              <div class="board-runner-hud" aria-label="Orientacao do tabuleiro">
                <span class="board-route-tag">Missao da semana</span>
                <strong>Casa ${String(nextStep.number).padStart(2, "0")} de 10 · ${nextStep.label}</strong>
                <small>${nextStep.done ? "Casa concluida. Continue ate a chegada." : "Este e o seu proximo movimento. Clique na casa marcada para jogar."}</small>
              </div>

              ${buildBoardPlayerIdentity(row, nextStep)}

              <div class="track-tabs board-context-track-tabs" aria-label="Escolha a trilha da semana">
                ${buildBoardTabs(row, week)}
              </div>
            </div>

            <div class="board-grid">
              ${boardSteps.map((step) => buildBoardStepButton(step, row)).join("")}
            </div>

            <div class="board-progress">
              <div class="board-progress-copy">
                <span>Progresso da semana</span>
                <div class="board-progress-track">
                  <span style="width:${trackProgress}%"></span>
                </div>
              </div>
              <strong>${completedCount} / 10 casas</strong>
            </div>
          </div>

          <div class="board-legend">
            <span class="board-legend-item"><i class="board-legend-dot done"></i> feita</span>
            <span class="board-legend-item"><i class="board-legend-dot active"></i> ativa</span>
            <span class="board-legend-item"><i class="board-legend-dot next"></i> proxima</span>
            <span class="board-legend-item"><i class="board-legend-dot locked"></i> bloqueada</span>
          </div>

          <div class="board-focus-note">
            ${
              panelOpen
                ? `Painel aberto na casa ${String(
                    boardSteps.find((step) => step.id === state.selectedBoardStep)?.number || nextStep.number,
                  ).padStart(2, "0")}. O tabuleiro continua fixo na trilha ${TRACKS[track].title}.`
                : `Como jogar: siga da Largada ate a Chegada. Casa 03 abre video, casa 04 abre fichas guiadas, casa 08 e o quiz.`
            }
          </div>

          ${buildWeekCeremonyOverlay()}
          ${buildWeekIntroOverlay(row, week, nextStep)}
        </section>
      </div>

      <aside class="board-aside" aria-hidden="${panelOpen ? "false" : "true"}">
        <div class="board-aside-inner">
          ${
            panelOpen
              ? `
                <section class="board-detail">
                  ${buildBoardDetail(row, track, week, weekStatus, boardSteps)}
                </section>
              `
              : ""
          }
        </div>
      </aside>
    </div>
  `;
}

function renderMentorFeedbackCard() {
  const row = state.currentRow;
  const feedbackShell = els.mentorFeedbackCard.parentElement;
  if (!row || row.isMentor) {
    els.mentorFeedbackCard.classList.add("hidden");
    feedbackShell?.classList.remove("feedback-only-visible");
    return;
  }

  let feedbackWeek = state.selectedWeek;
  let feedback = getFeedbackEntry(row.id, feedbackWeek);
  if (!feedback && state.classWeek !== feedbackWeek) {
    feedbackWeek = state.classWeek;
    feedback = getFeedbackEntry(row.id, feedbackWeek);
  }
  if (!feedback) {
    els.mentorFeedbackCard.classList.add("hidden");
    feedbackShell?.classList.remove("feedback-only-visible");
    return;
  }

  els.mentorFeedbackCard.classList.remove("hidden");
  feedbackShell?.classList.add("feedback-only-visible");
  els.mentorFeedbackCard.innerHTML = `
    <p class="eyebrow">Feedback do mentor</p>
    <h3>Comentario da semana ${feedbackWeek}</h3>
    <p>${escapeHtml(feedback.text)}</p>
  `;
}

function renderLeaderboard() {
  const leaderXp = state.leaderboard[0]?.xp || 1;
  const currentId = state.currentRow?.id;

  els.leaderboardList.innerHTML = state.leaderboard
    .map((row, index) => {
      const relative = clamp(Math.round((row.xp / leaderXp) * 100), 0, 100);
      const mine = row.id === currentId ? "mine" : "";
      return `
        <li class="leaderboard-row ${mine}">
          <div class="leaderboard-headline">
            <span class="leaderboard-rank">#${index + 1}</span>
            <img src="${row.avatar_path}" alt="Avatar ${row.display_name}" />
            <div>
              <strong>${row.display_name}</strong>
              <p>${row.archetypeName} | streak ${row.metrics.streak}</p>
            </div>
            <strong class="mono">${row.xp} XP</strong>
          </div>
          <div class="leaderboard-bar"><span style="width:${relative}%"></span></div>
        </li>
      `;
    })
    .join("");
}

function renderBadges() {
  const row = state.currentRow;
  if (!row) return;
  const earned = row.badges.earned
    .map(
      (badge) => `
      <li class="badge-item">
        <span class="badge-pill">Desbloqueada</span>
        <strong>${badge.name}</strong>
        <small>${badge.description}</small>
      </li>
    `,
    )
    .join("");

  const next = row.badges.next
    ? `
      <li class="badge-item locked">
        <span class="badge-pill">Proxima</span>
        <strong>${row.badges.next.name}</strong>
        <small>${row.badges.next.description}</small>
      </li>
    `
    : "";

  els.badgeList.innerHTML =
    earned || next
      ? `${earned}${next}`
      : `<li class="badge-item locked"><strong>Nenhuma badge ainda</strong><small>Conclua a primeira semana para iniciar a vitrine.</small></li>`;
}

function deriveMentorFocusTag(stats) {
  if (stats.quiz >= 80 && stats.progress >= 70) return "em_dia";
  if (!stats.practiceDone) return "pratica_pendente";
  if (stats.quiz < 60) return "refazer_quiz";
  if (stats.progress < 40) return "recuperar_atraso";
  return "em_dia";
}

function getFeedbackAgeDays(playerId) {
  const entry = getFeedbackEntry(playerId, state.classWeek);
  if (!entry?.updatedAt) return Infinity;

  const updatedAt = Date.parse(entry.updatedAt);
  if (Number.isNaN(updatedAt)) return Infinity;

  return Math.floor(Math.max(0, Date.now() - updatedAt) / 86400000);
}

function buildMentorStudentStats(player) {
  const demo = mode === "local" ? MENTOR_DEMO_STATS[player.display_name] : null;
  const feedback = getFeedbackEntry(player.id, state.classWeek);
  const feedbackBonus = feedback?.text ? MENTOR_FEEDBACK_XP : 0;
  const progress = demo?.progress ?? player.metrics.progressoGeral;
  const quiz = demo?.quiz ?? player.metrics.quizUltimaSemana;
  const practiceDone =
    demo?.practiceDone ??
    !TRACK_ORDER.some((track) => !getProgressItem(player.progress, track, state.classWeek).practiceDone);
  const focus = demo?.focus || deriveMentorFocusTag({ progress, quiz, practiceDone });
  const xp = demo ? demo.xp + feedbackBonus : player.xp;

  return {
    player,
    xp,
    progress,
    quiz,
    practiceDone,
    challengeDone: demo?.challengeDone ?? isWeekComplete(player, state.classWeek),
    activeThisWeek: demo?.activeThisWeek ?? getWeekStatus(player, state.classWeek) !== "locked",
    focus,
    feedbackText: feedback?.text || "",
    feedbackAgeDays: getFeedbackAgeDays(player.id),
  };
}

function buildMentorProgressBar(progress) {
  return `
    <div class="mentor-progress-cell">
      <div class="mentor-progress-bar"><span style="width:${clamp(progress, 0, 100)}%"></span></div>
      <span>${progress}%</span>
    </div>
  `;
}

function buildMentorFocusTag(focus) {
  return `<span class="focus-tag ${focus}">${MENTOR_FOCUS_LABELS[focus] || focus}</span>`;
}

function buildMentorSilenceBanner(rows) {
  const silentRows = rows.filter((item) => item.feedbackAgeDays >= 5);
  if (!silentRows.length) return "";

  const names = silentRows.map((item) => item.player.display_name).join(", ");
  return `
    <aside class="mentor-silence-banner">
      <p>Participantes sem feedback: <strong>${escapeHtml(names)}</strong></p>
      <div class="mentor-silence-actions">
        ${silentRows
          .map(
            (item) => `
              <button type="button" data-jump-feedback="${item.player.id}">
                ${escapeHtml(item.player.display_name)}
              </button>
            `,
          )
          .join("")}
      </div>
    </aside>
  `;
}

function buildMentorFeedbackCard(item) {
  const { player } = item;
  const saved = state.feedbackSaveFlash === player.id;
  return `
    <article class="mentor-feedback-card" id="mentor-feedback-card-${player.id}">
      <div class="mentor-feedback-person">
        <img src="${player.avatar_path}" alt="Avatar ${player.display_name}" />
        <div>
          <strong>${escapeHtml(player.display_name)}</strong>
          <span>${escapeHtml(player.archetypeName)}</span>
        </div>
      </div>
      <textarea
        id="feedback-${player.id}"
        rows="2"
        placeholder="Escreva um comentário para ${escapeAttribute(player.display_name)}..."
      >${escapeHtml(item.feedbackText)}</textarea>
      <button type="button" class="${saved ? "saved" : ""}" data-save-feedback="${player.id}">
        ${saved ? "Salvo ✓" : "Salvar feedback"}
      </button>
    </article>
  `;
}

function buildMentorMobileCard(item) {
  const { player } = item;
  return `
    <article class="mentor-student-card">
      <div class="mentor-user">
        <img src="${player.avatar_path}" alt="Avatar ${player.display_name}" />
        <div>
          <strong>${escapeHtml(player.display_name)}</strong>
          <p>${escapeHtml(player.archetypeName)}</p>
        </div>
      </div>
      <dl>
        <div><dt>XP</dt><dd>${item.xp}</dd></div>
        <div><dt>Quiz S${state.classWeek}</dt><dd>${item.quiz}%</dd></div>
        <div><dt>Progresso</dt><dd>${item.progress}%</dd></div>
      </dl>
      ${buildMentorProgressBar(item.progress)}
      ${buildMentorFocusTag(item.focus)}
    </article>
  `;
}

function buildMentorPlanBlock() {
  const currentPlan = getPlanWeek(state.classWeek);

  return `
    <section class="mentor-block mentor-plan-block">
      <div class="section-head">
        <div>
          <p class="eyebrow">Mapa da Jornada</p>
          <h3>Semana ${currentPlan.semana} - ${escapeHtml(currentPlan.titulo)}</h3>
        </div>
        <span class="status-chip">${escapeHtml(currentPlan.periodo)}</span>
      </div>

      <div class="mentor-plan-current">
        <article>
          <p class="eyebrow">Objetivo da turma</p>
          <strong>${escapeHtml(currentPlan.objetivo)}</strong>
        </article>
        <article>
          <p class="eyebrow">Entrega esperada</p>
          <strong>${escapeHtml(currentPlan.entrega)}</strong>
        </article>
        <article>
          <p class="eyebrow">Foco do Mentor</p>
          <strong>${escapeHtml(currentPlan.foco_mentor)}</strong>
        </article>
      </div>

      <div class="mentor-plan-track-grid" aria-label="Trilhas paralelas da semana">
        <article class="roadmap-track-card leilao">
          <p class="eyebrow">Trilha Leilão</p>
          <strong>${escapeHtml(currentPlan.trilha_leilao)}</strong>
        </article>
        <article class="roadmap-track-card house-flipping">
          <p class="eyebrow">Trilha House Flipping</p>
          <strong>${escapeHtml(currentPlan.trilha_house_flipping)}</strong>
        </article>
      </div>

      <div class="mentor-plan-rail" aria-label="Plano macro de 8 semanas">
        ${PLANO_JORNADA.map((item) => {
          const status =
            item.semana < state.classWeek ? "done" : item.semana === state.classWeek ? "active" : item.semana >= 5 ? "preview" : "locked";
          return `
            <article class="mentor-plan-chip ${status}">
              <span>S${item.semana}</span>
              <strong>${escapeHtml(item.titulo)}</strong>
              <small>${escapeHtml(item.periodo)}</small>
            </article>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

function renderMentorPanel() {
  const row = state.currentRow;
  if (!row?.isMentor) {
    els.mentorPanel.classList.add("hidden");
    return;
  }

  const players = state.mentorRows
    .filter((item) => !item.isMentor)
    .sort((a, b) => MENTOR_STUDENT_ORDER.indexOf(a.id) - MENTOR_STUDENT_ORDER.indexOf(b.id))
    .map(buildMentorStudentStats);
  els.mentorPanel.classList.remove("hidden");

  const playerCount = players.length || 1;
  const avgXp = Math.round(players.reduce((sum, item) => sum + item.xp, 0) / playerCount);
  const avgQuiz = Math.round(players.reduce((sum, item) => sum + item.quiz, 0) / playerCount);
  const activeCount = players.filter((item) => item.activeThisWeek).length;
  const completedChallenges = players.filter((item) => item.challengeDone).length;

  els.mentorPanel.innerHTML = `
    ${buildMentorSilenceBanner(players)}
    ${buildMentorPlanBlock()}

    <section class="mentor-block mentor-metrics-block">
      <div class="mentor-summary" id="mentorSummary">
        <article class="mentor-kpi">
          <strong>${avgXp}</strong>
          <p>Média XP da turma</p>
        </article>
        <article class="mentor-kpi">
          <strong>${activeCount}</strong>
          <p>Participantes ativos</p>
        </article>
        <article class="mentor-kpi">
          <strong>${avgQuiz}%</strong>
          <p>Quiz médio da semana</p>
        </article>
        <article class="mentor-kpi">
          <strong>${completedChallenges} / ${players.length}</strong>
          <p>Desafios entregues</p>
        </article>
      </div>
    </section>

    <div class="mentor-workspace">
      <section class="mentor-block mentor-progress-block">
        <div class="section-head">
          <div>
            <p class="eyebrow">Progresso individual</p>
            <h3>Turma na semana S${state.classWeek}</h3>
          </div>
        </div>
        <div class="mentor-table-wrap">
          <table class="mentor-table" id="mentorTable">
            <thead>
              <tr>
                <th>Participante</th>
                <th>XP</th>
                <th>Progresso</th>
                <th>Quiz S${state.classWeek}</th>
                <th>Foco recomendado</th>
              </tr>
            </thead>
            <tbody>
              ${players
                .map(
                  (item) => `
                    <tr>
                      <td>
                        <div class="mentor-user">
                          <img src="${item.player.avatar_path}" alt="Avatar ${item.player.display_name}" />
                          <div>
                            <strong>${escapeHtml(item.player.display_name)}</strong>
                            <p>${escapeHtml(item.player.archetypeName)}</p>
                          </div>
                        </div>
                      </td>
                      <td>${item.xp}</td>
                      <td>${buildMentorProgressBar(item.progress)}</td>
                      <td>${item.quiz}%</td>
                      <td>${buildMentorFocusTag(item.focus)}</td>
                    </tr>
                  `,
                )
                .join("")}
            </tbody>
          </table>
        </div>
        <div class="mentor-mobile-cards">
          ${players.map(buildMentorMobileCard).join("")}
        </div>
      </section>

      <section class="mentor-block mentor-feedback-block">
        <div class="section-head">
          <div>
            <p class="eyebrow">Feedback por participante</p>
            <h3>Loop semanal do Mentor</h3>
          </div>
        </div>
        <div class="mentor-feedback-list">
          ${players.map(buildMentorFeedbackCard).join("")}
        </div>
      </section>
    </div>
  `;
}

function render() {
  const logged = Boolean(state.currentRow);
  const isMentor = Boolean(state.currentRow?.isMentor);
  document.body.classList.toggle("auth-screen", !logged);
  document.body.classList.toggle("mentor-screen", isMentor);
  document.body.classList.toggle("board-screen", logged && !isMentor);
  els.authView.classList.toggle("hidden", logged);
  els.appView.classList.toggle("hidden", !logged);
  els.appView.classList.toggle("board-home", logged && !isMentor);
  els.appView.classList.toggle("mentor-home", isMentor);
  renderTopbar();

  if (!logged) {
    renderPilotRoster();
    return;
  }

  syncSelectedWeek();
  if (isMentor) {
    renderMentorPanel();
    return;
  }

  syncBoardSelection();
  renderPersonaCard();
  renderMissionCard();
  renderJourneyMap();
  renderWeekDetail();
  renderMentorFeedbackCard();
  renderJourneyRoadmapCard();
  renderLeaderboard();
  renderBadges();
  renderMentorPanel();

  if (state.resourceHintIndex !== null && !state.resourceContext) {
    openResourceViewer(state.selectedBoardTrack, state.selectedWeek, state.resourceHintIndex);
    state.resourceHintIndex = null;
  }
}

async function bootstrapSession(user, profile, progress, flags) {
  state.user = user;
  state.profile = normalizeProfile(profile);
  state.progress = progress || {};
  ensureAllWeeks(state.progress);
  state.flags = mergeFlags(state.profile, flags || {});
  await refreshComputedState();
  applyViewSelectionHint();
  syncSelectedWeek();
  state.weekIntroOpen = shouldShowWeekIntro(state.currentRow, state.selectedWeek);
  render();
}

async function loadLocalSessionIfAny() {
  const sessionId = localStorage.getItem(LS_SESSION);
  if (!sessionId) return;
  const raw = readLocalUsers().find((user) => user.id === sessionId);
  if (!raw) return;
  const profile = normalizeProfile(raw);
  await bootstrapSession(
    raw,
    profile,
    readLocalProgress(profile.id),
    readLocalFlags(profile.id),
  );
}

async function loadSharedSessionIfAny() {
  const sessionId = localStorage.getItem(LS_SESSION);
  if (!sessionId) return;

  if (mode === "local") {
    await loadLocalSessionIfAny();
    return;
  }

  const row = state.mentorRows.find((participant) => participant.id === sessionId);
  if (!row) return;

  await bootstrapSession(
    row,
    row,
    await loadSupabaseProgress(row.id),
    defaultFlagsForProfile(row),
  );
}

async function loadSharedAutoLoginIfAny() {
  const hint = readDevAutoLoginHint();
  if (!hint) return false;

  const participant = mode === "local" ? findLocalUserByHint(hint) : findSeededParticipantByHint(hint);
  if (!participant) {
    setFeedback(`Nao encontrei participante para autologin: ${hint}`, true);
    return false;
  }

  const profile = normalizeProfile(participant);
  await quickLoginParticipant(profile.id);
  clearDevAutoLoginHint();
  setFeedback(`Autologin de desenvolvimento ativo para ${profile.display_name}.`);
  return true;
}

async function loadSupabaseSessionIfAny() {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();
  if (error) throw error;
  if (!session?.user) return;
  const profile = await ensureSupabaseProfile(session.user);
  const progress = await loadSupabaseProgress(session.user.id);
  await bootstrapSession(session.user, profile, progress, {});
}

async function persistCurrentProgress(track, week) {
  const item = getProgressItem(state.progress, track, week);
  if (mode === "supabase") {
    await saveSupabaseProgress(state.profile.id, track, week, item);
  } else {
    writeLocalProgress(state.profile.id, state.progress);
  }
}

function taskPatch(taskKey, checked, currentItem) {
  const meta = TASK_META[taskKey];
  return {
    [taskKey]: checked,
    [meta.dateField]: checked ? currentItem[meta.dateField] || new Date().toISOString() : null,
    updatedAt: new Date().toISOString(),
  };
}

async function setTaskValue(track, week, task, checked) {
  const normalizedWeek = Number(week);
  const wasWeekComplete = state.currentRow ? isWeekComplete(state.currentRow, normalizedWeek) : false;
  const current = getProgressItem(state.progress, track, normalizedWeek);
  if (task === "studyDone" && checked && !current.contentDone) {
    throw new Error("Marque o conteudo como li/assisti antes de concluir o estudo.");
  }

  state.progress[progressKey(track, normalizedWeek)] = {
    ...current,
    ...taskPatch(task, checked, current),
  };

  await persistCurrentProgress(track, normalizedWeek);
  await refreshComputedState();
  maybeOpenWeekCeremony(normalizedWeek, wasWeekComplete);
  render();
}

async function handleTaskChange(event) {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || !input.dataset.task) return;
  const { track, week, task } = input.dataset;
  try {
    await setTaskValue(track, week, task, input.checked);
  } catch (error) {
    input.checked = !input.checked;
    setFeedback(error.message, true);
  }
}

async function handleTaskToggle(track, week, task, checked) {
  await setTaskValue(track, week, task, checked);
}

async function saveQuizScore(track, week, weekData, formData) {
  const wasWeekComplete = state.currentRow ? isWeekComplete(state.currentRow, week) : false;
  const hits = weekData.quiz.reduce((sum, question, index) => {
    return sum + (Number(formData.get(`q${index}`)) === question.answer ? 1 : 0);
  }, 0);
  const score = Math.round((hits / weekData.quiz.length) * 100);
  const current = getProgressItem(state.progress, track, week);

  state.progress[progressKey(track, week)] = {
    ...current,
    quizScore: score,
    quizAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await persistCurrentProgress(track, week);
  await refreshComputedState();
  maybeOpenWeekCeremony(week, wasWeekComplete);
  return score;
}

function openQuiz(track, week) {
  const weekData = TRACKS[track].weeks[Number(week) - 1];
  if (!weekData) return;
  state.quizContext = { track, week: Number(week), weekData };
  els.quizTitle.textContent = `Quiz | ${TRACKS[track].title} | semana ${week}`;
  els.quizFeedback.textContent = "";
  els.quizQuestions.innerHTML = weekData.quiz
    .map(
      (question, index) => `
      <fieldset>
        <legend>${index + 1}. ${question.question}</legend>
        ${question.options
          .map(
            (option, optionIndex) => `
          <label class="option">
            <input type="radio" name="q${index}" value="${optionIndex}" required />
            <span>${option}</span>
          </label>
        `,
          )
          .join("")}
      </fieldset>
    `,
    )
    .join("");
  els.quizModal.showModal();
}

function closeQuiz() {
  els.quizModal.close();
  state.quizContext = null;
}

async function handleQuizSubmit(event) {
  event.preventDefault();
  if (!state.quizContext) return;
  const formData = new FormData(els.quizForm);
  const score = await saveQuizScore(
    state.quizContext.track,
    state.quizContext.week,
    state.quizContext.weekData,
    formData,
  );
  state.inlineQuizStatus = {
    track: state.quizContext.track,
    week: state.quizContext.week,
    message:
      score >= QUIZ_PASSING_SCORE
        ? `Aprovado com ${score}.`
        : `Nota ${score}. Revise e tente outra vez.`,
  };
  els.quizFeedback.textContent =
    score >= QUIZ_PASSING_SCORE
      ? `Aprovado com ${score}.`
      : `Nota ${score}. Revise e tente outra vez.`;
  render();
  setTimeout(closeQuiz, 900);
}

async function handleInlineQuizSubmit(form) {
  const track = form.getAttribute("data-track");
  const week = Number(form.getAttribute("data-week"));
  const weekData = getTrackWeek(track, week);
  if (!weekData) return;

  const formData = new FormData(form);
  const score = await saveQuizScore(track, week, weekData, formData);
  state.inlineQuizStatus = {
    track,
    week,
    message:
      score >= QUIZ_PASSING_SCORE
        ? `Aprovado com ${score}.`
        : `Nota ${score}. Revise o material e tente outra vez.`,
  };
  render();
}

async function handleSpecialAction(action) {
  if (!state.profile) return;
  const flags = {
    ...state.flags,
    [action]: true,
  };
  state.flags = flags;
  if (mode === "local") {
    writeLocalFlags(state.profile.id, flags);
  }
  await refreshComputedState();
  render();
}

async function handleContentSeen(track, week) {
  const current = getProgressItem(state.progress, track, week);
  if (current.contentDone) return;

  state.progress[progressKey(track, week)] = {
    ...current,
    contentDone: true,
    contentAt: current.contentAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await persistCurrentProgress(track, week);
  await refreshComputedState();
  render();
}

async function handleSaveFeedback(userId) {
  const input = document.getElementById(`feedback-${userId}`);
  if (!(input instanceof HTMLTextAreaElement)) return;
  await saveFeedbackEntry(userId, state.classWeek, input.value);
  state.feedbackSaveFlash = userId;
  if (feedbackFlashTimer) window.clearTimeout(feedbackFlashTimer);
  await refreshComputedState();
  render();
  feedbackFlashTimer = window.setTimeout(() => {
    if (state.feedbackSaveFlash === userId) {
      state.feedbackSaveFlash = null;
      render();
    }
  }, MENTOR_FEEDBACK_FLASH_MS);
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  setFeedback("");

  const email = els.emailInput.value.trim();
  const password = els.passwordInput.value.trim();
  const name = els.nameInput.value.trim();

  try {
    if (state.authMode === "signup" && password.length < 6) {
      throw new Error("Use senha com pelo menos 6 caracteres.");
    }

    if (mode === "supabase") {
      if (state.authMode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name } },
        });
        if (error) throw error;
        if (!data.user) throw new Error("Nao foi possivel criar conta.");
        if (!data.session) {
          setFeedback("Conta criada. Confirme o e-mail para liberar login.");
          return;
        }
        const profile = await ensureSupabaseProfile(data.user, name);
        const progress = await loadSupabaseProgress(data.user.id);
        await bootstrapSession(data.user, profile, progress, {});
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        const profile = await ensureSupabaseProfile(data.user);
        const progress = await loadSupabaseProgress(data.user.id);
        await bootstrapSession(data.user, profile, progress, {});
      }
    } else {
      const profile =
        state.authMode === "signup"
          ? await localSignUp(name || email.split("@")[0], email, password)
          : await localSignIn(email, password);
      await bootstrapSession(
        profile,
        profile,
        readLocalProgress(profile.id),
        readLocalFlags(profile.id),
      );
    }

    els.authForm.reset();
  } catch (error) {
    setFeedback(error.message || "Erro ao autenticar.", true);
  }
}

async function logout() {
  if (mode === "supabase") {
    await supabase.auth.signOut();
  } else {
    clearLocalSession();
  }
  state.user = null;
  state.profile = null;
  state.progress = {};
  state.flags = {};
  state.currentRow = null;
  state.mentorRows = [];
  state.leaderboard = [];
  state.collectiveMap = {};
  state.selectedWeek = null;
  state.selectedBoardTrack = null;
  state.selectedBoardStep = null;
  state.boardPanelOpen = false;
  state.inlineQuizStatus = null;
  state.resourceContext = null;
  state.modalResourceContext = null;
  state.resourceHintIndex = null;
  state.weekCeremony = null;
  state.selectedRosterParticipant = null;
  state.feedbackSaveFlash = null;
  if (feedbackFlashTimer) {
    window.clearTimeout(feedbackFlashTimer);
    feedbackFlashTimer = null;
  }
  if (mode === "local") {
    setFeedback("Escolha um personagem para liberar a entrada na Arena.");
  } else {
    setFeedback("");
  }
  render();
}

function bindEvents() {
  els.switchAuthBtn.addEventListener("click", switchAuthMode);
  els.authForm.addEventListener("submit", (event) => {
    handleAuthSubmit(event).catch((error) => setFeedback(error.message, true));
  });
  els.authView.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const participantBtn = target.closest("[data-select-participant]");
    if (participantBtn) {
      state.selectedRosterParticipant = participantBtn.getAttribute("data-select-participant");
      setFeedback("");
      renderPilotRoster();
      return;
    }

    const enterArenaBtn = target.closest("[data-enter-arena]");
    if (!enterArenaBtn || !state.selectedRosterParticipant) return;

    quickLoginParticipant(state.selectedRosterParticipant).catch((error) =>
      setFeedback(error.message || "Nao consegui entrar com este participante.", true),
    );
  });
  els.logoutBtn.addEventListener("click", () => {
    logout().catch((error) => setFeedback(error.message, true));
  });
  els.refreshLeaderboardBtn.addEventListener("click", () => {
    refreshComputedState()
      .then(render)
      .catch((error) => setFeedback(error.message || "Erro ao atualizar ranking.", true));
  });
  els.closeQuizBtn.addEventListener("click", closeQuiz);
  els.closeResourceBtn.addEventListener("click", closeResourceViewer);
  els.resourceModal.addEventListener("close", () => {
    state.modalResourceContext = null;
  });
  els.quizForm.addEventListener("submit", (event) => {
    handleQuizSubmit(event).catch((error) => {
      els.quizFeedback.textContent = error.message || "Erro ao corrigir quiz.";
    });
  });

  els.appView.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const advanceCeremonyBtn = target.closest("[data-advance-week-ceremony]");
    if (advanceCeremonyBtn) {
      closeWeekCeremony(true);
      return;
    }

    const closeCeremonyBtn = target.closest("[data-close-week-ceremony]");
    if (closeCeremonyBtn) {
      closeWeekCeremony(false);
      return;
    }

    const startCeremonyBtn = target.closest("[data-start-week-ceremony]");
    if (startCeremonyBtn) {
      openWeekCeremony(Number(startCeremonyBtn.getAttribute("data-week")));
      render();
      return;
    }

    const startWeekIntroBtn = target.closest("[data-start-week-intro]");
    if (startWeekIntroBtn) {
      closeWeekIntro(true);
      return;
    }

    const skipWeekIntroBtn = target.closest("[data-skip-week-intro]");
    if (skipWeekIntroBtn) {
      closeWeekIntro(false);
      return;
    }

    const weekBtn = target.closest("[data-select-week]");
    if (weekBtn) {
      state.selectedWeek = Number(weekBtn.getAttribute("data-select-week"));
      state.selectedBoardStep = null;
      state.boardPanelOpen = false;
      state.resourceContext = null;
      state.modalResourceContext = null;
      state.inlineQuizStatus = null;
      render();
      return;
    }

    const trackBtn = target.closest("[data-select-track]");
    if (trackBtn) {
      state.selectedBoardTrack = trackBtn.getAttribute("data-select-track");
      state.selectedBoardStep = null;
      state.boardPanelOpen = false;
      state.resourceContext = null;
      state.modalResourceContext = null;
      state.inlineQuizStatus = null;
      render();
      return;
    }

    const stepBtn = target.closest("[data-select-step]");
    if (stepBtn) {
      const requestedStep = stepBtn.getAttribute("data-select-step");
      const requested = buildBoardSteps(
        state.currentRow,
        state.selectedBoardTrack,
        state.selectedWeek || getViewerActiveWeek(state.currentRow),
      ).find((step) => step.id === requestedStep);
      if (requested?.visualTone === "locked") return;
      state.selectedBoardStep = requestedStep;
      state.boardPanelOpen = true;
      state.resourceContext = null;
      state.modalResourceContext = null;
      render();
      return;
    }

    const closeBoardPanelBtn = target.closest("[data-close-board-panel]");
    if (closeBoardPanelBtn) {
      state.boardPanelOpen = false;
      state.resourceContext = null;
      state.modalResourceContext = null;
      if (state.currentRow && state.selectedBoardTrack) {
        state.selectedBoardStep = getRecommendedBoardStep(
          state.currentRow,
          state.selectedBoardTrack,
          state.selectedWeek || getViewerActiveWeek(state.currentRow),
        );
      }
      render();
      return;
    }

    const quizBtn = target.closest("[data-open-quiz]");
    if (quizBtn) {
      openQuiz(quizBtn.getAttribute("data-track"), quizBtn.getAttribute("data-week"));
      return;
    }

    const actionBtn = target.closest("[data-flag-action]");
    if (actionBtn) {
      handleSpecialAction(actionBtn.getAttribute("data-flag-action")).catch((error) =>
        setFeedback(error.message, true),
      );
      return;
    }

    const contentBtn = target.closest("[data-mark-content]");
    if (contentBtn) {
      handleContentSeen(contentBtn.getAttribute("data-track"), Number(contentBtn.getAttribute("data-week"))).catch((error) =>
        setFeedback(error.message, true),
      );
      return;
    }

    const resourceModalBtn = target.closest("[data-open-resource-modal]");
    if (resourceModalBtn) {
      openResourceDialog(
        resourceModalBtn.getAttribute("data-track"),
        Number(resourceModalBtn.getAttribute("data-week")),
        Number(resourceModalBtn.getAttribute("data-resource-index")),
      );
      return;
    }

    const resourceBtn = target.closest("[data-open-resource]");
    if (resourceBtn) {
      openResourceViewer(
        resourceBtn.getAttribute("data-track"),
        Number(resourceBtn.getAttribute("data-week")),
        Number(resourceBtn.getAttribute("data-resource-index")),
      );
      return;
    }

    const taskToggle = target.closest("[data-toggle-task]");
    if (taskToggle) {
      handleTaskToggle(
        taskToggle.getAttribute("data-track"),
        Number(taskToggle.getAttribute("data-week")),
        taskToggle.getAttribute("data-task"),
        taskToggle.getAttribute("data-task-value") === "true",
      ).catch((error) => setFeedback(error.message, true));
      return;
    }

    const jumpFeedbackBtn = target.closest("[data-jump-feedback]");
    if (jumpFeedbackBtn) {
      const input = document.getElementById(`feedback-${jumpFeedbackBtn.getAttribute("data-jump-feedback")}`);
      if (input instanceof HTMLTextAreaElement) {
        input.scrollIntoView({ behavior: "smooth", block: "center" });
        input.focus();
      }
      return;
    }

    const feedbackBtn = target.closest("[data-save-feedback]");
    if (feedbackBtn) {
      handleSaveFeedback(feedbackBtn.getAttribute("data-save-feedback")).catch((error) =>
        setFeedback(error.message, true),
      );
      return;
    }
  });

  els.appView.addEventListener("change", (event) => {
    handleTaskChange(event).catch((error) => setFeedback(error.message, true));
  });

  els.appView.addEventListener("submit", (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || form.getAttribute("data-quiz-form") !== "true") return;
    event.preventDefault();
    handleInlineQuizSubmit(form).catch((error) => setFeedback(error.message, true));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !state.weekCeremony) return;
    event.preventDefault();
    closeWeekCeremony(false);
  });
}

async function init() {
  renderPilotRoster();
  applyEntryModeCopy();
  els.modeChip.textContent =
    mode === "supabase" ? "Modo online compartilhado" : "Modo local piloto";

  if (mode === "local" || mode === "supabase") {
    els.switchAuthBtn.classList.add("hidden");
    els.nameInput.closest("label").classList.add("hidden");
    els.authForm.classList.add("hidden");
  } else {
    els.authForm.classList.remove("hidden");
    applyAuthMode();
  }

  applyAuthMode();
  bindEvents();

  try {
    if (mode === "supabase") {
      await seedSupabaseParticipantsIfNeeded();
      await refreshComputedState();
      const autoLogged = await loadSharedAutoLoginIfAny();
      if (!autoLogged) {
        await loadSharedSessionIfAny();
      }
      if (!state.currentRow) {
        setFeedback("Escolha um personagem para liberar a entrada na Arena online.");
      }
    } else {
      seedLocalParticipantsIfNeeded();
      const autoLogged = await loadSharedAutoLoginIfAny();
      if (!autoLogged) {
        await refreshComputedState();
        await loadSharedSessionIfAny();
      }
      if (!state.currentRow) {
        setFeedback(
          "Escolha um personagem para liberar a entrada na Arena.",
        );
      }
    }
  } catch (error) {
    setFeedback(error.message || "Falha ao iniciar a app.", true);
  }

  render();
}

init();


