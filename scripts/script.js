const QUALIFICATION_POINTS = 7730;
const DATA_URL = 'data/data.json';
const RUNTIME_CACHE_NAME = 'sinner-tracker-runtime-v12';
const ROADMAP_CURRENT_WINDOW_MS = 14 * 86400000;
const ROADMAP_VISIBLE_COUNT = 5;

const ISO_NORMALIZE = {
    ES: 'ESP', SR: 'SRB', DE: 'GER', IT: 'ITA', US: 'USA', GB: 'GBR', FR: 'FRA',
    AU: 'AUS', RU: 'RUS', GR: 'GRE', NO: 'NOR', CA: 'CAN', AR: 'ARG', CZ: 'CZE',
    PL: 'POL', UK: 'GBR', CHN: 'CHN', GBR: 'GBR', FRA: 'FRA', USA: 'USA',
    AUS: 'AUS', ITA: 'ITA', ESP: 'ESP', MON: 'MON', CAN: 'CAN', GER: 'GER', SRB: 'SRB'
};

const TZ_MAP = {
    AUS: 'Australia/Melbourne', ESP: 'Europe/Madrid', FRA: 'Europe/Paris', GBR: 'Europe/London',
    USA: 'America/New_York', ITA: 'Europe/Rome', MON: 'Europe/Monaco', CHN: 'Asia/Shanghai',
    GER: 'Europe/Berlin', CAN: 'America/Toronto', SRB: 'Europe/Belgrade'
};

let currentLang = localStorage.getItem('language') || 'it';
if (!['it', 'en'].includes(currentLang)) currentLang = 'it';

let currentMatchFilter = 'all';
let currentChartMode = 'history';
let currentTrophyFilter = 'all';
let currentTournFilter = 'all';
let injuryOverride = null; // null = follow data.injury.active, true/false = manual preview
let nextTimer = null;

const SVG_ICONS = {
    trophy: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9H4a2 2 0 01-2-2V5h4m12 4h2a2 2 0 002-2V5h-4M6 4h12v5a6 6 0 01-12 0V4zM12 15v5m-4 0h8"/></svg>',
    crown: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 18h20l-2-11-5 4-3-6-3 6-5-4-2 11z"/></svg>',
    medal: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="14" r="6"/><path d="M8.2 3L12 8l3.8-5M5 3l3.5 6M19 3l-3.5 6"/></svg>'
};

const T = {
    it: {
        skipToContent: 'Vai al contenuto',
        navOverview: 'Overview', navInjury: 'Infortunio', navPerformance: 'Prestazioni',
        navRoadmap: 'Calendario', navHistory: 'Storico', navTrophies: 'Trofei',
        navRivalries: 'H2H', navTournaments: 'Tornei',
        heroEyebrow: 'ATP Tour · The Fox Dashboard',
        heroSubtitle: 'N. {ranking} al mondo · Tennista italiano',
        liveNow: 'In Diretta', recentForm: 'Forma Recente', winStreak: 'Striscia vittorie',
        injuryBadge: 'In recupero',
        viewMatches: 'Vedi Partite', shareBanner: 'Condividi', installApp: 'Installa',
        injuryToggleOn: 'Recupero: ON', injuryToggleOff: 'Recupero: OFF',
        injuryPanelKicker: 'Stato Fisico', injuryOutChip: 'STOP MEDICO',
        injuryReturnLabel: 'Rientro Stimato', injurySkippedLabel: 'Tornei Saltati',
        injuryViewDetail: 'Apri scheda recupero',
        injuryKicker: 'Bollettino Medico', injurySectionTitle: 'Stato Infortunio e Recupero',
        injuryActiveBadge: 'Recupero in corso', injuryClinicalLabel: 'Quadro Clinico',
        injurySurgeryDate: 'Data Intervento',
        injuryTimelineLabel: 'Fasi del Recupero', injuryTimelineSub: 'Progressione riabilitativa',
        injuryImpactLabel: 'Impatto Stagionale', injuryImpactSub: 'Calcolato da roadmap e tornei',
        injurySkippedEvents: 'Tornei a 0 pt (Ledger)', injuryPointsAtRisk: 'Punti in Difesa a 0 pt',
        injuryPhase1: 'Intervento chirurgico', injuryPhase1Sub: 'Operazione bandelletta ileotibiale',
        injuryPhase2: 'Riabilitazione iniziale', injuryPhase2Sub: 'Scarico, mobilita e fisioterapia',
        injuryPhase3: 'Ritorno in campo', injuryPhase3Sub: 'Allenamento atletico e test tecnici',
        injuryPhase4: 'Rientro circuito ATP', injuryPhase4Sub: 'Iscrizione e primo match ufficiale',
        overviewTitle: 'Panoramica Stagione', rankingTitle: 'Classifica ATP',
        rankingSub: 'Singolare maschile', titlesYTD: 'Titoli YTD', titlesSub: 'Stagione in corso',
        winLossTitle: 'Vittorie / Sconfitte', pointsTitle: 'Punti ATP',
        streakTitle: 'Striscia Attuale', streakSub: 'Vittorie consecutive',
        goldenTag: 'Impresa Storica', goldenMastersTitle: 'Career Golden Masters',
        goldenMastersSub: 'Tutti e 9 i titoli ATP Masters 1000 conquistati',
        raceToTurin: 'Race to Turin', qualificationLine: 'Soglia qualificazione',
        qualifying: 'Qualificazione in corso...', qualified: 'QUALIFICATO',
        aboveLine: 'sopra la soglia', belowLine: 'alla soglia',
        perfKicker: 'Analisi Tecnica', performanceTitle: 'Prestazioni',
        seasonStats: 'Snapshot stagionale', foxStats: 'The Fox Stats',
        foxStatsSub: 'Percentuali chiave al servizio e in risposta',
        surfaceMastery: 'Vittorie per Superficie', surfaceSub: 'Ripartizione vittorie YTD',
        winsYTD: 'Vittorie YTD', bioTitle: "Carta d'Identita", bioSub: 'Profilo ufficiale ATP',
        bioHeight: 'Altezza', bioWeight: 'Peso', bioPlays: 'Mano', bioPro: 'Pro dal',
        bioCoaches: 'Team Tecnico', birthplace: 'Luogo di nascita',
        roadmapKicker: 'ATP Calendar', roadmapTitle: 'Calendario',
        majorEvents: 'Prossimi Grandi Eventi',
        historyKicker: 'Match Log & Ranking', historyTitle: 'Storico Partite e Punti',
        historySub: 'Risultati recenti e andamento ATP',
        recentMatches: 'Partite Recenti', recentMatchesSub: 'Ultimi risultati registrati',
        pointsEvolution: 'Evoluzione Punti', pointsEvolutionSub: 'Storico reale, stagionale e variazione netta',
        modeHistory: 'Storico', season: 'Stagione', net: 'Netto',
        pkHigh: 'Massimo raggiunto', pkCurrent: 'Attuale', pkDelta: 'Variazione',
        trophiesKicker: 'Palmares', trophyCabinet: 'Bacheca Trofei',
        h2hKicker: 'Head to Head', rivalries: 'Rivalita', h2hSub: 'Bilancio diretto',
        pigeon: 'Miglior H2H', nemesis: 'Peggior H2H', h2hDifference: 'Differenziale',
        h2hMethod: 'Il miglior e peggior H2H derivano dal differenziale tra vittorie e sconfitte contro i rivali monitorati.',
        tournKicker: 'Points Ledger', tournaments: 'Dettaglio Tornei',
        tournamentsSub: 'Punti da difendere vs guadagnati',
        tournHeader: 'Torneo', defendingHeader: 'Da Difendere',
        earnedHeader: 'Guadagnati', netDiffHeader: 'Differenza', totalRow: 'Totale',
        filterPositive: 'Saldo +', filterNegative: 'Saldo -', filterZero: '0 pt',
        matchContext: 'Prossima Partita', eventContext: 'Prossimo Evento',
        localTime: 'Orario Locale', yourTime: 'Tuo Orario',
        countdownPrefix: 'Inizia tra', dataUpdated: 'Aggiornato',
        offline: 'Offline', online: 'Online', cacheNote: 'Ultimo snapshot salvato',
        sourceFallback: 'Fallback calendario · roadmap', noMatch: 'Avversario non ancora confermato',
        footerText: 'Sinner Tracker 2026 | Dashboard Non Ufficiale',
        securityNote: 'Solo dati statici lato client',
        serveIn: '1a di Servizio', bpSaved: 'PB Salvate', retWon: '1a Risposta Vinta', bpConv: 'PB Convertite',
        apiError: 'Statistica non disponibile per un problema esterno.',
        all: 'Tutti', wins: 'Vittorie', losses: 'Sconfitte', filterWin: 'V', filterLoss: 'S',
        gs: 'Grand Slam', masters: 'Masters 1000', finals: 'ATP Finals',
        noData: 'Nessun dato disponibile',
        noteHistory: 'Snapshot storici reali salvati in data/data.json.',
        noteSeason: 'Proiezione stagionale basata sui movimenti torneo per torneo.',
        noteNet: 'Variazione netta cumulata = punti guadagnati - punti da difendere.',
        resultWin: 'V', resultLoss: 'S', dataSource: 'Fonte dei dati',
        surfaceHard: 'Cemento', surfaceClay: 'Terra', surfaceGrass: 'Erba', indoorHard: 'Cemento Indoor',
        unknown: 'Sconosciuto', withdrawn: 'Ritirato', current: 'In corso', past: 'Concluso',
        nextTag: 'Prossimo', toBeDefined: 'Da definire', notEntered: 'Da inserire',
        competitionsWord: 'competizioni', trophiesWord: 'trofei',
        totalTitlesLabel: 'Totali',
        tbd: 'TBD',
        waiting: 'In attesa',
        turinWithdrawnNote: 'Torino segnato come ritirato nella roadmap 2026.'
    },
    en: {
        skipToContent: 'Skip to content',
        navOverview: 'Overview', navInjury: 'Injury', navPerformance: 'Performance',
        navRoadmap: 'Roadmap', navHistory: 'History', navTrophies: 'Trophies',
        navRivalries: 'H2H', navTournaments: 'Tournaments',
        heroEyebrow: 'ATP Tour · The Fox Dashboard',
        heroSubtitle: 'World No. {ranking} · Italian tennis player',
        liveNow: 'Live Now', recentForm: 'Recent Form', winStreak: 'Win Streak',
        injuryBadge: 'Recovering',
        viewMatches: 'View Matches', shareBanner: 'Share', installApp: 'Install',
        injuryToggleOn: 'Recovery: ON', injuryToggleOff: 'Recovery: OFF',
        injuryPanelKicker: 'Fitness Status', injuryOutChip: 'SIDELINED',
        injuryReturnLabel: 'Est. Return', injurySkippedLabel: 'Events Skipped',
        injuryViewDetail: 'Open recovery card',
        injuryKicker: 'Medical Update', injurySectionTitle: 'Injury & Recovery Status',
        injuryActiveBadge: 'Rehab in progress', injuryClinicalLabel: 'Clinical Summary',
        injurySurgeryDate: 'Surgery Date',
        injuryTimelineLabel: 'Recovery Phases', injuryTimelineSub: 'Rehabilitation progress',
        injuryImpactLabel: 'Season Impact', injuryImpactSub: 'Derived from roadmap & ledger',
        injurySkippedEvents: '0 pt Events (Ledger)', injuryPointsAtRisk: 'Defending at 0 pt',
        injuryPhase1: 'Surgical procedure', injuryPhase1Sub: 'Iliotibial band surgery',
        injuryPhase2: 'Early rehabilitation', injuryPhase2Sub: 'Offloading, mobility and physio',
        injuryPhase3: 'Return to court', injuryPhase3Sub: 'Fitness block and hitting drills',
        injuryPhase4: 'ATP Tour return', injuryPhase4Sub: 'Entry confirmation & first match',
        overviewTitle: 'Season Overview', rankingTitle: 'ATP Ranking',
        rankingSub: "Men's singles", titlesYTD: 'Titles YTD', titlesSub: 'Current season',
        winLossTitle: 'Win / Loss', pointsTitle: 'ATP Points',
        streakTitle: 'Current Streak', streakSub: 'Consecutive wins',
        goldenTag: 'Historic Milestone', goldenMastersTitle: 'Career Golden Masters',
        goldenMastersSub: 'All 9 ATP Masters 1000 titles conquered',
        raceToTurin: 'Race to Turin', qualificationLine: 'Qualification line',
        qualifying: 'Qualifying...', qualified: 'QUALIFIED',
        aboveLine: 'above the line', belowLine: 'to the line',
        perfKicker: 'Technical Analytics', performanceTitle: 'Performance',
        seasonStats: 'Season snapshot', foxStats: 'The Fox Stats',
        foxStatsSub: 'Key serve and return percentages',
        surfaceMastery: 'Surface Mastery', surfaceSub: 'Wins distribution YTD',
        winsYTD: 'Wins YTD', bioTitle: 'Identity Card', bioSub: 'Official ATP profile',
        bioHeight: 'Height', bioWeight: 'Weight', bioPlays: 'Plays', bioPro: 'Pro Since',
        bioCoaches: 'Coaching Team', birthplace: 'Birthplace',
        roadmapKicker: 'ATP Calendar', roadmapTitle: 'Roadmap',
        majorEvents: 'Next Major Events',
        historyKicker: 'Match Log & Ranking', historyTitle: 'Match & Points History',
        historySub: 'Recent results and ATP progression',
        recentMatches: 'Recent Matches', recentMatchesSub: 'Latest recorded results',
        pointsEvolution: 'Points Evolution', pointsEvolutionSub: 'Real history, season run and net delta',
        modeHistory: 'History', season: 'Season', net: 'Net',
        pkHigh: 'Period high', pkCurrent: 'Current', pkDelta: 'Delta',
        trophiesKicker: 'Palmares', trophyCabinet: 'Trophy Cabinet',
        h2hKicker: 'Head to Head', rivalries: 'Rivalries', h2hSub: 'Head-to-head record',
        pigeon: 'Best H2H', nemesis: 'Worst H2H', h2hDifference: 'Differential',
        h2hMethod: 'Best / worst H2H is calculated from the win-loss differential against tracked rivals.',
        tournKicker: 'Points Ledger', tournaments: 'Tournament Breakdown',
        tournamentsSub: 'Defending vs earned points',
        tournHeader: 'Tournament', defendingHeader: 'Defending',
        earnedHeader: 'Earned', netDiffHeader: 'Net Diff', totalRow: 'Total',
        filterPositive: 'Net +', filterNegative: 'Net -', filterZero: '0 pt',
        matchContext: 'Next Match', eventContext: 'Next Event',
        localTime: 'Local Time', yourTime: 'Your Time',
        countdownPrefix: 'Starts in', dataUpdated: 'Updated',
        offline: 'Offline', online: 'Online', cacheNote: 'Last cached snapshot',
        sourceFallback: 'Schedule fallback · roadmap', noMatch: 'No confirmed opponent yet',
        footerText: 'Sinner Tracker 2026 | Unofficial Fan Dashboard',
        securityNote: 'Static client-side data only',
        serveIn: '1st Serve In', bpSaved: 'BPs Saved', retWon: '1st Return Won', bpConv: 'BPs Converted',
        apiError: 'Statistic unavailable due to an external error.',
        all: 'All', wins: 'Wins', losses: 'Losses', filterWin: 'W', filterLoss: 'L',
        gs: 'Grand Slam', masters: 'Masters 1000', finals: 'ATP Finals',
        noData: 'No data available',
        noteHistory: 'Actual rolling snapshots stored in data/data.json.',
        noteSeason: 'Season projection built from tournament point swings.',
        noteNet: 'Cumulative net delta = earned points - defending points.',
        resultWin: 'W', resultLoss: 'L', dataSource: 'Data source',
        surfaceHard: 'Hard', surfaceClay: 'Clay', surfaceGrass: 'Grass', indoorHard: 'Indoor Hard',
        unknown: 'Unknown', withdrawn: 'Withdrawn', current: 'Current', past: 'Played',
        nextTag: 'Next', toBeDefined: 'TBD', notEntered: 'Not set',
        competitionsWord: 'events', trophiesWord: 'trophies',
        totalTitlesLabel: 'Total',
        tbd: 'TBD',
        waiting: 'Pending',
        turinWithdrawnNote: 'Turin is marked withdrawn on the 2026 roadmap.'
    }
};

window._lastData = null;
window._radarChart = null;
window._doughnutChart = null;
window._lineChart = null;

const t = key => (T[currentLang] && T[currentLang][key] !== undefined) ? T[currentLang][key] : key;
const fmt = value => Number(value ?? 0).toLocaleString('en-US');

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>'"]/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;'
    }[c]));
}

function isoCode(raw) {
    const clean = String(raw || '').trim().toUpperCase();
    return ISO_NORMALIZE[clean] || clean.slice(0, 3) || 'INT';
}

function isInjuryActive(data) {
    if (typeof injuryOverride === 'boolean') return injuryOverride;
    return Boolean(data?.injury?.active);
}

/* =====================================================================
   THEME & LANGUAGE
   ===================================================================== */
function initTheme() {
    const saved = localStorage.getItem('theme');
    const isDark = saved ? saved === 'dark' : true;
    document.documentElement.classList.toggle('dark', isDark);
    updateThemeIcons(isDark);
}

function updateThemeIcons(isDark) {
    const sun = document.getElementById('theme-icon-sun');
    const moon = document.getElementById('theme-icon-moon');
    const btn = document.getElementById('dark-mode-btn');
    sun?.classList.toggle('hidden', !isDark);
    moon?.classList.toggle('hidden', isDark);
    if (btn) btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
}

function toggleDarkMode() {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeIcons(isDark);
    if (window._lastData) {
        renderRadarChart(window._lastData.stats);
        renderDoughnutChart(window._lastData.surface_mastery);
        renderPointsChart(window._lastData);
    }
}

function applyTranslations() {
    document.documentElement.lang = currentLang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (T[currentLang][key] !== undefined) el.textContent = T[currentLang][key];
    });
    const langBtn = document.getElementById('lang-btn');
    if (langBtn) langBtn.textContent = currentLang === 'it' ? 'EN' : 'IT';
    setNetworkStatus();
}

function toggleLanguage() {
    currentLang = currentLang === 'it' ? 'en' : 'it';
    localStorage.setItem('language', currentLang);
    if (window._lastData) renderDashboard(window._lastData);
    else applyTranslations();
}

function setNetworkStatus() {
    const online = navigator.onLine;
    const chip = document.getElementById('network-status');
    const text = document.getElementById('network-status-text');
    chip?.classList.toggle('online', online);
    chip?.classList.toggle('offline', !online);
    if (text) text.textContent = online ? t('online') : t('offline');
}

/* =====================================================================
   DATE HELPERS
   ===================================================================== */
function formatRelativeTime(iso) {
    if (!iso) return t('tbd');
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return t('tbd');
    const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
    if (seconds < 60) return currentLang === 'it' ? 'adesso' : 'just now';
    const mins = Math.floor(seconds / 60);
    if (mins < 60) return currentLang === 'it' ? `${mins}m fa` : `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return currentLang === 'it' ? `${hours}h fa` : `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return currentLang === 'it' ? `${days}g fa` : `${days}d ago`;
}

function formatDate(iso, options = {}) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return t('tbd');
    const locale = currentLang === 'it' ? 'it-IT' : 'en-US';
    return date.toLocaleDateString(locale, options);
}

function formatDateTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return t('tbd');
    const locale = currentLang === 'it' ? 'it-IT' : 'en-US';
    return date.toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });
}

function formatMatchDay(date) {
    const locale = currentLang === 'it' ? 'it-IT' : 'en-US';
    return date.toLocaleDateString(locale, { weekday: 'long', month: 'short', day: 'numeric' });
}

/* =====================================================================
   DATA HELPERS
   ===================================================================== */
function isValidMatch(match) {
    return Boolean(match && match.tournament && match.tournament !== 'Unknown Tournament' && match.date);
}

function getRoadmapEventsSorted(items) {
    return (Array.isArray(items) ? items : [])
        .map(item => ({
            ...item,
            ts: new Date(item.date).getTime(),
            endTs: item.end ? new Date(item.end).getTime() : new Date(item.date).getTime()
        }))
        .filter(item => Number.isFinite(item.ts))
        .sort((a, b) => a.ts - b.ts);
}

function getRoadmapWindow(items) {
    const now = Date.now();
    const events = getRoadmapEventsSorted(items);
    if (!events.length) return [];

    const played = events.filter(item => !item.withdrawn && item.endTs < now);
    const lastPlayed = played[played.length - 1] || events.find(item => !item.withdrawn && item.ts < now) || null;
    const current = events.find(item => item.ts <= now && now <= item.endTs) || null;
    const future = events.filter(item => item.ts > now);
    const upcoming = current ? [current, ...future] : future;

    const selected = lastPlayed ? [lastPlayed] : [];
    for (const item of upcoming) {
        if (selected.some(s => s.ts === item.ts && s.name === item.name)) continue;
        selected.push(item);
        if (selected.length === ROADMAP_VISIBLE_COUNT) break;
    }
    return selected.slice(0, ROADMAP_VISIBLE_COUNT);
}

function getNextEvent(data) {
    const now = Date.now();
    const events = getRoadmapEventsSorted(data.roadmap)
        .filter(item => !item.withdrawn && item.ts >= now - ROADMAP_CURRENT_WINDOW_MS);
    return events[0] || null;
}

function resolveNextContext(data) {
    const match = isValidMatch(data.next_match) ? data.next_match : null;
    if (match) return { type: 'match', item: match };
    return { type: 'event', item: getNextEvent(data) };
}

function computeInjuryImpact(data) {
    const roadmap = Array.isArray(data.roadmap) ? data.roadmap : [];
    const withdrawnRoadmap = roadmap.filter(x => Boolean(x.withdrawn));
    const tournaments = Array.isArray(data.tournaments) ? data.tournaments : [];
    const skippedLedger = tournaments.filter(x => Number(x.earned || 0) === 0 && Number(x.defending || 0) > 0);
    const pointsAtRisk = skippedLedger.reduce((sum, x) => sum + Number(x.defending || 0), 0);
    return { withdrawnRoadmap, skippedLedger, pointsAtRisk };
}

function surfaceLabel(name) {
    const key = { Hard: 'surfaceHard', Clay: 'surfaceClay', Grass: 'surfaceGrass' }[name];
    return key ? t(key) : String(name || '');
}

function formatCourtLabel(court) {
    const norm = String(court ?? '').trim();
    if (!norm) return t('tbd');
    if (/^i\.?hard$/i.test(norm) || /^indoor\s*hard$/i.test(norm)) return t('indoorHard');
    if (/^hard$/i.test(norm)) return t('surfaceHard');
    if (/^clay$/i.test(norm)) return t('surfaceClay');
    if (/^grass$/i.test(norm)) return t('surfaceGrass');
    return norm;
}

function surfaceClass(court) {
    const low = String(court ?? '').toLowerCase();
    if (low.includes('indoor')) return 'indoor';
    if (low.includes('clay')) return 'clay';
    if (low.includes('grass')) return 'grass';
    return 'hard';
}

/* =====================================================================
   RENDERERS
   ===================================================================== */
function renderFreshness(data) {
    const rel = formatRelativeTime(data.last_updated);
    const full = formatDateTime(data.last_updated);
    const label = `${t('dataUpdated')} ${rel}`;
    const h = document.getElementById('last-updated-header');
    const f = document.getElementById('freshness-label');
    const foot = document.getElementById('footer-updated');
    if (h) { h.textContent = label; h.title = full; }
    if (f) { f.textContent = label; f.title = full; }
    if (foot) foot.textContent = full;
}

function renderInjuryModule(data) {
    const active = isInjuryActive(data);
    const toggleBtn = document.getElementById('injury-toggle-btn');
    const toggleLabel = document.getElementById('injury-toggle-label');
    const navLink = document.getElementById('nav-injury-link');
    const section = document.getElementById('injury');
    const heroBadge = document.getElementById('hero-injury-badge');
    const panelMatch = document.getElementById('panel-match-mode');
    const panelInjury = document.getElementById('panel-injury-mode');

    if (toggleBtn) toggleBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    if (toggleLabel) toggleLabel.textContent = active ? t('injuryToggleOn') : t('injuryToggleOff');
    section?.classList.toggle('hidden', !active);
    navLink?.classList.toggle('hidden', !active);
    heroBadge?.classList.toggle('hidden', !active);
    panelMatch?.classList.toggle('hidden', active);
    panelInjury?.classList.toggle('hidden', !active);

    if (!active) return;

    const inj = data.injury || {};
    const title = currentLang === 'it'
        ? (inj.title_it || 'Intervento alla bandelletta ileotibiale del ginocchio')
        : (inj.title_en || 'Knee Iliotibial Band Surgery');
    const sub = currentLang === 'it'
        ? (inj.subtitle_it || 'Recupero post-operatorio in corso. Stop previsto per diversi mesi.')
        : (inj.subtitle_en || 'Post-surgery rehabilitation underway. Expected multi-month absence.');
    const ret = currentLang === 'it'
        ? (inj.expected_return_it || t('toBeDefined'))
        : (inj.expected_return_en || t('toBeDefined'));
    const surgDate = inj.surgery_date ? formatDate(inj.surgery_date, { year: 'numeric', month: 'short', day: 'numeric' }) : t('notEntered');
    const note = null;
    const impact = computeInjuryImpact(data);
    const skippedCount = impact.skippedLedger.length;

    document.getElementById('hero-injury-title').textContent = title;
    document.getElementById('hero-injury-sub').textContent = sub;
    document.getElementById('hero-injury-return').textContent = ret;
    document.getElementById('hero-injury-skipped').textContent = `${skippedCount} (${fmt(impact.pointsAtRisk)} pt)`;

    document.getElementById('injury-card-title').textContent = title;
    document.getElementById('injury-card-subtitle').textContent = sub;
    document.getElementById('injury-expected-return').textContent = ret;
    document.getElementById('injury-surgery-date').textContent = surgDate;
    document.getElementById('injury-note-text').textContent = note;

    document.getElementById('injury-skipped-count').textContent = `${impact.skippedLedger.length}`;
    document.getElementById('injury-points-risk').textContent = fmt(impact.pointsAtRisk);

    const chipsEl = document.getElementById('injury-skipped-chips');
    if (chipsEl) {
        chipsEl.innerHTML = impact.skippedLedger.map(item =>
            `<span class="skipped-chip">${escapeHTML(item.name)} (${fmt(item.defending)})</span>`
        ).join('');
    }

    const currentPhase = Math.max(1, Math.min(4, Number(inj.current_phase || 1)));
    const phases = [
        [t('injuryPhase1'), t('injuryPhase1Sub')],
        [t('injuryPhase2'), t('injuryPhase2Sub')],
        [t('injuryPhase3'), t('injuryPhase3Sub')],
        [t('injuryPhase4'), t('injuryPhase4Sub')]
    ];
    const listEl = document.getElementById('injury-phases-list');
    if (listEl) {
        listEl.innerHTML = phases.map(([pTitle, pSub], idx) => {
            const num = idx + 1;
            const state = num < currentPhase ? 'done' : num === currentPhase ? 'active' : 'pending';
            return `<li class="phase-item ${state}">
                <span class="phase-num" aria-hidden="true">${num < currentPhase ? '✓' : num}</span>
                <div class="phase-copy">
                    <strong>${escapeHTML(pTitle)}</strong>
                    <span>${escapeHTML(pSub)}</span>
                </div>
            </li>`;
        }).join('');
    }
}

function renderHero(data) {
    const context = resolveNextContext(data);
    const label = document.getElementById('next-context-label');
    const tourn = document.getElementById('next-tournament-display');
    const opp = document.getElementById('next-opponent-display');
    const round = document.getElementById('next-round-display');
    const localEl = document.getElementById('next-date-local');
    const userEl = document.getElementById('next-date-user');
    const dayEl = document.getElementById('next-date-day');
    const sourceEl = document.getElementById('next-source-note');
    const liveBadge = document.getElementById('hero-live-badge');

    const rankText = `#${data.ranking ?? '1'} ATP`;
    const rankBadge = document.getElementById('hero-rank-badge');
    if (rankBadge) rankBadge.innerHTML = `<span class="badge-live-bar"></span>${escapeHTML(rankText)}`;
    document.getElementById('ranking-display').textContent = `#${data.ranking ?? '1'}`;
    document.getElementById('hero-subtitle').textContent = t('heroSubtitle').replace('{ranking}', data.ranking ?? '1');

    const next = context.item;
    if (!next) {
        label.textContent = t('eventContext');
        tourn.textContent = t('noData');
        opp.textContent = t('noData');
        round.textContent = t('tbd');
        localEl.textContent = t('tbd');
        userEl.textContent = t('tbd');
        dayEl.textContent = t('tbd');
        sourceEl.textContent = t('tbd');
        liveBadge?.classList.add('hidden');
        return;
    }

    label.textContent = context.type === 'match' ? t('matchContext') : t('eventContext');
    tourn.textContent = next.tournament || next.name || t('unknown');
    if (context.type === 'match') {
        opp.textContent = (next.opponent && !['TBD', 'Unknown Player'].includes(next.opponent))
            ? `vs ${next.opponent}`
            : t('noMatch');
    } else {
        opp.textContent = `${isoCode(next.country)} · ${formatCourtLabel(next.court)}`;
    }
    round.textContent = next.round || formatCourtLabel(next.court);
    sourceEl.textContent = context.type === 'match' ? 'Tennis API · scheduled' : t('sourceFallback');

    if (next.date) {
        updateNextDate(next.date, next.countryAcr || next.country || 'ITA', localEl, userEl, dayEl, liveBadge);
        scheduleNextTimer(next.date);
    }
}

function updateNextDate(iso, country, localEl, userEl, dayEl, liveBadge) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return;
    const locale = currentLang === 'it' ? 'it-IT' : 'en-US';
    const timeOpts = { hour: '2-digit', minute: '2-digit', hour12: false };
    const tz = TZ_MAP[isoCode(country)] || Intl.DateTimeFormat().resolvedOptions().timeZone;
    const isLive = Date.now() >= date.getTime() && Date.now() <= date.getTime() + 3 * 3600 * 1000;
    liveBadge?.classList.toggle('hidden', !isLive);
    if (isLive) clearTimeout(nextTimer);
    const hasTime = !String(iso).endsWith('T00:00:00Z');
    localEl.textContent = hasTime ? date.toLocaleTimeString(locale, { ...timeOpts, timeZone: tz }) : t('tbd');
    userEl.textContent = hasTime ? date.toLocaleTimeString(locale, timeOpts) : t('tbd');
    dayEl.textContent = formatMatchDay(date);
}

function scheduleNextTimer(iso) {
    clearTimeout(nextTimer);
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return;
    const tick = () => {
        const diff = date.getTime() - Date.now();
        const el = document.getElementById('next-countdown');
        if (!el) return;
        if (diff <= 0) {
            el.textContent = t('liveNow');
            return;
        }
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        el.textContent = `${t('countdownPrefix')} ${d}d ${h}h ${m}m`;
        nextTimer = setTimeout(tick, 60000);
    };
    tick();
}

function renderHeroForm(data) {
    const form = document.getElementById('recent-form-display');
    const recent = Array.isArray(data.recent_form) ? data.recent_form : [];
    if (!recent.length) {
        form.innerHTML = `<span class="micro-label">${escapeHTML(t('noData'))}</span>`;
    } else {
        form.innerHTML = recent.map(m => {
            const isWin = Boolean(m.win);
            const opponent = escapeHTML(m.opponent || t('unknown'));
            const result = escapeHTML(m.result || t('tbd'));
            const letter = isWin ? t('resultWin') : t('resultLoss');
            return `<span class="form-dot ${isWin ? 'win' : 'loss'}" tabindex="0" aria-label="${escapeHTML(letter)} vs ${opponent}">${escapeHTML(letter)}<span class="tooltip"><strong>${opponent}</strong><br>${result}</span></span>`;
        }).join('');
    }
    const streak = Number(data.current_streak || 0);
    const badge = document.getElementById('hero-streak-badge');
    document.getElementById('hero-streak-count').textContent = `${streak}`;
    badge?.classList.toggle('hidden', streak < 3);
    document.getElementById('current-streak-display').textContent = `${streak}`;
}

function renderHeroStats(data) {
    const trophies = Array.isArray(data.trophies) ? data.trophies : [];
    const currentYear = 2026;
    const latestYear = Math.max(
        currentYear,
        ...trophies.map(x => Number(x.year) || 0)
    );
    const activeYear = trophies.some(x => Number(x.year) === new Date().getFullYear())
        ? new Date().getFullYear()
        : latestYear;
    const ytd = trophies.filter(x => Number(x.year) === activeYear && x.title !== 'Career Golden Masters').length;
    document.getElementById('titles-ytd-display').textContent = `${ytd}`;
    document.getElementById('titles-ytd-sub').textContent = `${t('titlesSub')} (${activeYear})`;

    const wl = String(data.win_loss || '0 - 0').replace(/\s*-\s*/g, ' - ');
    document.getElementById('win-loss-display').textContent = wl;
    const parts = wl.split('-').map(s => Number(s.trim()));
    const w = parts[0] || 0;
    const l = parts[1] || 0;
    const pct = (w + l) > 0 ? ((w / (w + l)) * 100).toFixed(1) : '0.0';
    document.getElementById('win-pct-display').textContent = `${pct}% win rate`;

    document.getElementById('total-points-display').textContent = fmt(data.total_points);

    const hist = Array.isArray(data.history?.points) ? data.history.points.slice().sort((a, b) => new Date(a.date) - new Date(b.date)) : [];
    const deltaEl = document.getElementById('points-delta-sub');
    if (deltaEl && hist.length >= 2) {
        const diff = Number(hist[hist.length - 1].points) - Number(hist[0].points);
        deltaEl.textContent = `${diff >= 0 ? '+' : ''}${fmt(diff)} (${hist.length} snap)`;
    }
}

function populateRace(data) {
    const racePoints = Number(data.race_points ?? (data.tournaments || []).reduce((sum, x) => sum + Number(x.earned || 0), 0));
    const pct = Math.min((racePoints / QUALIFICATION_POINTS) * 100, 100);
    const delta = racePoints - QUALIFICATION_POINTS;
    document.getElementById('race-points-display').textContent = fmt(racePoints);
    document.getElementById('race-pct-display').textContent = `${pct.toFixed(1)}%`;
    document.getElementById('race-line-value').textContent = fmt(QUALIFICATION_POINTS);
    document.getElementById('race-qualifier-label').textContent = `/ ${fmt(QUALIFICATION_POINTS)} pts`;

    const bar = document.getElementById('bar-race');
    requestAnimationFrame(() => { if (bar) bar.style.width = `${pct}%`; });

    const status = document.getElementById('race-status');
    const deltaEl = document.getElementById('race-delta');
    const turinWithdrawn = (Array.isArray(data.roadmap) ? data.roadmap : [])
        .some(e => /turin|finals/i.test(String(e.name || '')) && Boolean(e.withdrawn));

    if (delta >= 0) {
        status.textContent = t('qualified');
        status.className = 'race-badge-status text-green';
        deltaEl.textContent = turinWithdrawn
            ? `+${fmt(delta)} ${t('aboveLine')} · ${t('turinWithdrawnNote')}`
            : `+${fmt(delta)} ${t('aboveLine')}`;
    } else {
        status.textContent = t('qualifying');
        status.className = 'race-badge-status';
        deltaEl.textContent = `${fmt(Math.abs(delta))} ${t('belowLine')}`;
    }
}

function populateBio(bio) {
    if (!bio) return;
    document.getElementById('bio-height').textContent = bio.height ? `${bio.height} cm` : t('tbd');
    document.getElementById('bio-weight').textContent = bio.weight ? `${bio.weight} kg` : t('tbd');
    document.getElementById('bio-pro').textContent = bio.turned_pro || t('tbd');
    document.getElementById('bio-coach').textContent = bio.coach || t('tbd');
    document.getElementById('bio-birthplace').textContent = bio.birthplace || t('tbd');
    const hand = String(bio.plays || '').split(',')[0] || '';
    document.getElementById('bio-plays').textContent = currentLang === 'it'
        ? (hand.toLowerCase().includes('right') ? 'Destro' : hand.toLowerCase().includes('left') ? 'Mancino' : hand || t('tbd'))
        : (hand || t('tbd'));
}

function renderPerformanceStats(stats) {
    if (!stats) return;
    const items = [
        [t('serveIn'), stats.first_serve_in],
        [t('bpSaved'), stats.break_points_saved],
        [t('retWon'), stats.first_return_won],
        [t('bpConv'), stats.break_points_converted]
    ];
    document.getElementById('performance-stat-grid').innerHTML = items.map(([label, value]) => `
        <div class="mini-stat">
            <span>${escapeHTML(label)}</span>
            <strong>${Number(value ?? 0).toFixed(1)}%</strong>
        </div>`).join('');
}

function renderRadarChart(stats) {
    const el = document.getElementById('radarChart');
    if (!el || !stats || typeof Chart === 'undefined') return;
    const isDark = document.documentElement.classList.contains('dark');
    const textColor = isDark ? '#cbd5e1' : '#334155';
    const gridColor = isDark ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.10)';
    if (window._radarChart) window._radarChart.destroy();
    window._radarChart = new Chart(el.getContext('2d'), {
        type: 'radar',
        data: {
            labels: [t('serveIn'), t('bpSaved'), t('retWon'), t('bpConv')],
            datasets: [{
                data: [stats.first_serve_in, stats.break_points_saved, stats.first_return_won, stats.break_points_converted],
                backgroundColor: 'rgba(249,115,22,0.18)',
                borderColor: '#f97316',
                borderWidth: 2.5,
                pointBackgroundColor: '#f97316',
                pointBorderColor: isDark ? '#05080f' : '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 4.5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                r: {
                    angleLines: { color: gridColor },
                    grid: { color: gridColor },
                    pointLabels: { color: textColor, font: { size: 11, weight: '700', family: 'Archivo' } },
                    ticks: { display: false },
                    suggestedMin: 0,
                    suggestedMax: 100
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: c => `${c.raw}%` } }
            }
        }
    });
}

function renderDoughnutChart(surface) {
    const el = document.getElementById('doughnutChart');
    if (!el || !surface || typeof Chart === 'undefined') return;
    const colors = ['#3b82f6', '#ea580c', '#22c55e'];
    const names = ['Hard', 'Clay', 'Grass'];
    const values = names.map(n => Number(surface[n] ?? 0));
    const total = values.reduce((a, b) => a + b, 0);

    document.getElementById('total-wins-center').textContent = `${total}`;
    document.getElementById('surface-stat-list').innerHTML = names.map((name, i) => {
        const pct = total > 0 ? ((values[i] / total) * 100).toFixed(0) : '0';
        return `<div class="surface-row">
            <span class="surface-label-wrap">
                <span class="surface-swatch" style="background:${colors[i]}"></span>
                <span>${escapeHTML(surfaceLabel(name))}</span>
            </span>
            <span class="surface-val-wrap">
                <strong>${fmt(values[i])}</strong>
                <span class="surface-pct">${pct}%</span>
            </span>
        </div>`;
    }).join('');

    const isDark = document.documentElement.classList.contains('dark');
    if (window._doughnutChart) window._doughnutChart.destroy();
    window._doughnutChart = new Chart(el.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: names.map(surfaceLabel),
            datasets: [{
                data: values,
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: isDark ? '#0e1626' : '#ffffff',
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            cutout: '74%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: isDark ? '#94a3b8' : '#475569',
                        padding: 12,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        font: { family: 'Archivo', size: 11, weight: '700' },
                        boxWidth: 8
                    }
                }
            }
        }
    });
}

function renderRoadmap(items) {
    const container = document.getElementById('roadmap-container');
    if (!container) return;

    const now = Date.now();
    const visibleEvents = getRoadmapWindow(items);
    if (!visibleEvents.length) {
        container.innerHTML = `<div class="empty-state">${escapeHTML(t('noData'))}</div>`;
        return;
    }

    const firstUpcoming = visibleEvents.find(ev => !ev.withdrawn && ev.ts > now);

    container.innerHTML = visibleEvents.map(ev => {
        const isWithdrawn = Boolean(ev.withdrawn);
        const isCurrent = ev.ts <= now && now <= ev.endTs;
        const isPast = ev.endTs < now;
        const isNext = !isCurrent && !isWithdrawn && ev === firstUpcoming;
        const cls = surfaceClass(ev.court);
        const dateLabel = formatDate(ev.date, { month: 'short', day: 'numeric', year: 'numeric' });
        const countryCode = isoCode(ev.country);

        const badges = [];
        if (isCurrent) badges.push(`<span class="rm-badge rm-current">${escapeHTML(t('current'))}</span>`);
        if (isNext) badges.push(`<span class="rm-badge rm-next">${escapeHTML(t('nextTag'))}</span>`);
        if (isWithdrawn) badges.push(`<span class="rm-badge rm-out">${escapeHTML(t('withdrawn'))}</span>`);
        if (!isWithdrawn && isPast) badges.push(`<span class="rm-badge rm-done">${escapeHTML(t('past'))}</span>`);

        return `<article class="roadmap-stop ${cls} ${isPast ? 'past' : ''} ${isNext ? 'next' : ''} ${isWithdrawn ? 'withdrawn' : ''}">
            <div class="roadmap-node" aria-hidden="true"></div>
            <div class="roadmap-box">
                <div class="roadmap-badges">${badges.join('')}</div>
                <p class="roadmap-date">${escapeHTML(dateLabel)}</p>
                <h3 class="roadmap-name">${escapeHTML(ev.name)}</h3>
                <div class="roadmap-foot">
                    <span class="iso-mini">${escapeHTML(countryCode)}</span>
                    <span>${escapeHTML(formatCourtLabel(ev.court))}</span>
                </div>
            </div>
        </article>`;
    }).join('');
}

function renderMatchHistory(data) {
    const list = document.getElementById('match-history-list');
    const matches = Array.isArray(data.recent_form) ? data.recent_form : [];
    const filtered = matches.filter(m => currentMatchFilter === 'all' || (currentMatchFilter === 'win' ? m.win : !m.win));
    if (!filtered.length) {
        list.innerHTML = `<div class="empty-state">${escapeHTML(t('noData'))}</div>`;
        return;
    }
    list.innerHTML = filtered.map(m => {
        const win = Boolean(m.win);
        const letter = win ? t('resultWin') : t('resultLoss');
        return `<article class="match-row">
            <div class="result-badge ${win ? 'win' : 'loss'}">${escapeHTML(letter)}</div>
            <div class="match-info">
                <strong>${escapeHTML(m.opponent || t('unknown'))}</strong>
                <span>${escapeHTML(m.result || t('tbd'))}</span>
            </div>
        </article>`;
    }).join('');
}

function buildPointSeries(data, mode) {
    const tournaments = Array.isArray(data.tournaments) ? data.tournaments : [];
    const history = Array.isArray(data.history?.points)
        ? data.history.points.slice().sort((a, b) => new Date(a.date) - new Date(b.date))
        : [];

    if (mode === 'history' && history.length >= 2) {
        return {
            labels: history.map(x => formatDate(x.date, { month: 'short', day: 'numeric' })),
            values: history.map(x => Number(x.points || 0)),
            note: t('noteHistory')
        };
    }

    if (mode === 'net') {
        let total = 0;
        return {
            labels: tournaments.map(x => x.name),
            values: tournaments.map(x => { total += Number(x.earned || 0) - Number(x.defending || 0); return total; }),
            note: t('noteNet')
        };
    }

    const totalNet = tournaments.reduce((s, x) => s + (Number(x.earned || 0) - Number(x.defending || 0)), 0);
    let running = Number(data.total_points || 0) - totalNet;
    return {
        labels: tournaments.map(x => x.name),
        values: tournaments.map(x => { running += Number(x.earned || 0) - Number(x.defending || 0); return running; }),
        note: t('noteSeason')
    };
}

function renderPointsChart(data) {
    const el = document.getElementById('pointsChart');
    if (!el || typeof Chart === 'undefined') return;

    const series = buildPointSeries(data, currentChartMode);
    const kpiStrip = document.getElementById('points-kpi-strip');
    if (kpiStrip && series.values.length) {
        const high = Math.max(...series.values);
        const cur = series.values[series.values.length - 1];
        const delta = cur - series.values[0];
        kpiStrip.innerHTML = `
            <div class="pk-box"><span>${escapeHTML(t('pkHigh'))}</span><strong>${fmt(high)}</strong></div>
            <div class="pk-box"><span>${escapeHTML(t('pkCurrent'))}</span><strong>${fmt(cur)}</strong></div>
            <div class="pk-box"><span>${escapeHTML(t('pkDelta'))}</span><strong class="${delta >= 0 ? 'text-green' : 'text-red'}">${delta > 0 ? '+' : ''}${fmt(delta)}</strong></div>
        `;
    }

    const isDark = document.documentElement.classList.contains('dark');
    const grid = isDark ? 'rgba(148,163,184,0.14)' : 'rgba(15,23,42,0.08)';
    const ticks = isDark ? '#94a3b8' : '#475569';
    const lineColor = currentChartMode === 'net' ? '#3b82f6' : '#f97316';
    const fillBg = currentChartMode === 'net' ? 'rgba(59,130,246,0.14)' : 'rgba(249,115,22,0.14)';

    if (window._lineChart) window._lineChart.destroy();
    window._lineChart = new Chart(el.getContext('2d'), {
        type: 'line',
        data: {
            labels: series.labels,
            datasets: [{
                data: series.values,
                borderColor: lineColor,
                backgroundColor: fillBg,
                fill: true,
                tension: 0.34,
                borderWidth: 2.8,
                pointBackgroundColor: lineColor,
                pointRadius: series.values.length > 20 ? 2.5 : 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { intersect: false, mode: 'index' },
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: c => `${c.raw > 0 && currentChartMode === 'net' ? '+' : ''}${fmt(c.raw)} pts` } }
            },
            scales: {
                y: { grid: { color: grid }, ticks: { color: ticks, font: { family: 'JetBrains Mono', size: 10, weight: '600' } } },
                x: { grid: { display: false }, ticks: { color: ticks, font: { family: 'Archivo', size: 10, weight: '600' }, maxRotation: 35, maxTicksLimit: 10 } }
            }
        }
    });

    const noteEl = document.getElementById('points-history-note');
    if (noteEl) noteEl.textContent = series.note;
}

function renderTrophies(trophies) {
    const cabinet = document.getElementById('trophy-cabinet');
    const filterHost = document.getElementById('trophy-filters');
    const all = Array.isArray(trophies) ? trophies : [];

    const categories = [
        ['all', t('all')],
        ['Grand Slam', t('gs')],
        ['Masters 1000', t('masters')],
        ['ATP Finals', t('finals')]
    ];
    filterHost.innerHTML = categories.map(([val, label]) =>
        `<button class="seg-btn ${currentTrophyFilter === val ? 'active' : ''}" data-trophy-filter="${escapeHTML(val)}" type="button">${escapeHTML(label)}</button>`
    ).join('');

    const groupedMap = new Map();
    for (const tr of all) {
        const title = String(tr.title || t('unknown'));
        const cat = title === 'Career Golden Masters' ? 'Masters 1000' : (tr.category || 'Masters 1000');
        const key = `${cat}::${title}`;
        if (!groupedMap.has(key)) groupedMap.set(key, { title, category: cat, years: [] });
        if (tr.year !== undefined && tr.year !== null && !groupedMap.get(key).years.includes(String(tr.year))) {
            groupedMap.get(key).years.push(String(tr.year));
        }
    }

    const grouped = Array.from(groupedMap.values()).sort((a, b) => {
        const ay = Math.max(...a.years.map(Number).filter(Number.isFinite), 0);
        const by = Math.max(...b.years.map(Number).filter(Number.isFinite), 0);
        return by - ay || a.title.localeCompare(b.title);
    });

    const filtered = currentTrophyFilter === 'all' ? grouped : grouped.filter(x => x.category === currentTrophyFilter);
    const totalCount = filtered.reduce((sum, x) => sum + (x.title === 'Career Golden Masters' ? 0 : x.years.length), 0);
    document.getElementById('trophy-count').textContent = `${filtered.length} ${t('competitionsWord')} · ${totalCount} ${t('trophiesWord')}`;

    cabinet.innerHTML = filtered.map(tr => {
        const cls = tr.title === 'Career Golden Masters'
            ? 'golden'
            : tr.category === 'Grand Slam'
                ? 'slam'
                : tr.category === 'ATP Finals'
                    ? 'finals'
                    : 'masters';
        const icon = tr.title === 'Career Golden Masters'
            ? SVG_ICONS.crown
            : tr.category === 'ATP Finals'
                ? SVG_ICONS.medal
                : SVG_ICONS.trophy;
        const yearsLabel = tr.years.slice().sort().join(' · ') || t('tbd');
        return `<article class="trophy-card ${cls}">
            <div class="trophy-ico-wrap">${icon}</div>
            <span class="trophy-cat">${escapeHTML(tr.title === 'Career Golden Masters' ? t('goldenTag') : tr.category)}</span>
            <div class="trophy-name">${escapeHTML(tr.title)}</div>
            <span class="year-badge">${escapeHTML(yearsLabel)}</span>
        </article>`;
    }).join('');
}

function renderH2H(rivalries, special) {
    const host = document.getElementById('h2h-container');
    const items = Array.isArray(rivalries) ? rivalries : [];
    host.innerHTML = items.map(r => {
        const wins = Number(r.wins || 0);
        const losses = Number(r.losses || 0);
        const total = wins + losses;
        const pct = total ? (wins / total) * 100 : 0;
        return `<article class="surface-card h2h-card">
            <div class="h2h-top">
                <div>
                    <span class="iso-mini">${escapeHTML(isoCode(r.country))}</span>
                    <p class="h2h-name">${escapeHTML(r.name)}</p>
                    <p class="h2h-record">${wins} - ${losses}</p>
                </div>
                <span class="h2h-pct">${pct.toFixed(0)}%</span>
            </div>
            <div>
                <div class="h2h-bar">
                    <span class="h2h-bar-win" style="width:${pct}%"></span>
                    <span class="h2h-bar-loss" style="width:${100 - pct}%"></span>
                </div>
                <div class="h2h-meta">
                    <span>${wins} ${escapeHTML(t('wins').toLowerCase())}</span>
                    <span>${losses} ${escapeHTML(t('losses').toLowerCase())}</span>
                </div>
            </div>
        </article>`;
    }).join('');

    if (special?.pigeon) {
        document.getElementById('pigeon-name').textContent = special.pigeon.name;
        document.getElementById('pigeon-score').textContent = `${Number(special.pigeon.wins || 0)} - ${Number(special.pigeon.losses || 0)}`;
        const diff = Math.max(0, Number(special.pigeon.diff ?? (special.pigeon.wins - special.pigeon.losses)));
        document.getElementById('pigeon-detail').textContent = `${t('h2hDifference')}: +${diff}`;
    }
    if (special?.nemesis) {
        document.getElementById('nemesis-name').textContent = special.nemesis.name;
        document.getElementById('nemesis-score').textContent = `${Number(special.nemesis.wins || 0)} - ${Number(special.nemesis.losses || 0)}`;
        const diff = Number(special.nemesis.diff ?? (special.nemesis.wins - special.nemesis.losses));
        document.getElementById('nemesis-detail').textContent = `${t('h2hDifference')}: ${diff}`;
    }
}

function renderTournamentTable(tournaments) {
    const tbody = document.getElementById('tournament-data');
    const tfoot = document.getElementById('tournament-foot');
    const all = Array.isArray(tournaments) ? tournaments : [];

    const filtered = all.filter(item => {
        const earned = Number(item.earned || 0);
        const defending = Number(item.defending || 0);
        const diff = earned - defending;
        if (currentTournFilter === 'positive') return diff > 0;
        if (currentTournFilter === 'negative') return diff < 0;
        if (currentTournFilter === 'zero') return earned === 0;
        return true;
    });

    if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="4" class="empty-state">${escapeHTML(t('noData'))}</td></tr>`;
        tfoot.innerHTML = '';
        return;
    }

    let totDef = 0;
    let totEarn = 0;
    tbody.innerHTML = filtered.map(item => {
        const def = Number(item.defending || 0);
        const earn = Number(item.earned || 0);
        const diff = earn - def;
        totDef += def;
        totEarn += earn;
        const cls = diff > 0 ? 'positive' : diff < 0 ? 'negative' : 'neutral';
        return `<tr>
            <td><strong>${escapeHTML(item.name)}</strong></td>
            <td class="num">${fmt(def)}</td>
            <td class="num"><strong>${fmt(earn)}</strong></td>
            <td class="num ${cls}">${diff > 0 ? '+' : ''}${fmt(diff)}</td>
        </tr>`;
    }).join('');

    const totDiff = totEarn - totDef;
    const totCls = totDiff > 0 ? 'positive' : totDiff < 0 ? 'negative' : 'neutral';
    tfoot.innerHTML = `<tr>
        <td>${escapeHTML(t('totalRow'))} (${filtered.length})</td>
        <td class="num">${fmt(totDef)}</td>
        <td class="num">${fmt(totEarn)}</td>
        <td class="num ${totCls}">${totDiff > 0 ? '+' : ''}${fmt(totDiff)}</td>
    </tr>`;
}

function renderDashboard(data) {
    window._lastData = data;
    applyTranslations();
    renderFreshness(data);
    renderInjuryModule(data);
    renderHero(data);
    renderHeroForm(data);
    renderHeroStats(data);
    populateRace(data);
    populateBio(data.bio);
    renderPerformanceStats(data.stats);
    renderRadarChart(data.stats);
    renderDoughnutChart(data.surface_mastery);
    renderRoadmap(data.roadmap);
    renderMatchHistory(data);
    renderPointsChart(data);
    renderTrophies(data.trophies);
    renderH2H(data.rivalries, data.special_h2h);
    renderTournamentTable(data.tournaments);
}

/* =====================================================================
   DATA LOADING & INTERACTIONS
   ===================================================================== */
async function loadData() {
    try {
        const response = await fetch(`${DATA_URL}?v=${Date.now()}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
    } catch (error) {
        try {
            const cache = await caches.open(RUNTIME_CACHE_NAME);
            const cached = await cache.match(DATA_URL) || await cache.match(new Request(DATA_URL));
            if (cached) return await cached.json();
        } catch (_cacheError) {
            /* ignore cache error */
        }
        throw error;
    }
}

function initScrollSpy() {
    const links = Array.from(document.querySelectorAll('#section-nav a[data-nav]'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            links.forEach(a => a.classList.toggle('active', a.getAttribute('data-nav') === id));
        });
    }, { rootMargin: '-32% 0px -56% 0px', threshold: 0 });

    links.forEach(a => {
        const target = document.getElementById(a.getAttribute('data-nav'));
        if (target) observer.observe(target);
    });
}

function initShareButton() {
    const btn = document.getElementById('share-btn');
    if (!btn) return;
    btn.addEventListener('click', async () => {
        const hero = document.getElementById('hero-banner');
        try {
            if (typeof html2canvas !== 'function') {
                if (navigator.share) await navigator.share({ title: 'Sinner Tracker', url: location.href });
                return;
            }
            const canvas = await html2canvas(hero, { scale: 2, backgroundColor: '#05080f', useCORS: true });
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.94));
            if (navigator.share && blob) {
                const file = new File([blob], 'SinnerTracker-Card.jpg', { type: 'image/jpeg' });
                if (navigator.canShare?.({ files: [file] })) {
                    await navigator.share({ files: [file], title: 'Sinner Tracker' });
                    return;
                }
            }
            const link = document.createElement('a');
            link.href = canvas.toDataURL('image/jpeg', 0.94);
            link.download = 'SinnerTracker-Card.jpg';
            link.click();
        } catch (_err) {
            /* user cancelled */
        }
    });
}

let _deferredInstall = null;
function initInstallPrompt() {
    const button = document.getElementById('install-btn');
    if (!button) return;
    window.addEventListener('beforeinstallprompt', event => {
        event.preventDefault();
        _deferredInstall = event;
        button.classList.remove('hidden');
    });
    button.addEventListener('click', async () => {
        if (!_deferredInstall) return;
        _deferredInstall.prompt();
        await _deferredInstall.userChoice.catch(() => null);
        _deferredInstall = null;
        button.classList.add('hidden');
    });
    window.addEventListener('appinstalled', () => {
        _deferredInstall = null;
        button.classList.add('hidden');
    });
}

function setupInteractions() {
    document.getElementById('dark-mode-btn')?.addEventListener('click', toggleDarkMode);
    document.getElementById('lang-btn')?.addEventListener('click', toggleLanguage);
    document.getElementById('injury-toggle-btn')?.addEventListener('click', () => {
        if (!window._lastData) return;
        injuryOverride = !isInjuryActive(window._lastData);
        renderInjuryModule(window._lastData);
    });

    window.addEventListener('online', setNetworkStatus);
    window.addEventListener('offline', setNetworkStatus);

    document.querySelectorAll('[data-match-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
            currentMatchFilter = btn.dataset.matchFilter;
            document.querySelectorAll('[data-match-filter]').forEach(x => x.classList.toggle('active', x === btn));
            if (window._lastData) renderMatchHistory(window._lastData);
        });
    });

    document.querySelectorAll('[data-chart-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
            currentChartMode = btn.dataset.chartMode;
            document.querySelectorAll('[data-chart-mode]').forEach(x => x.classList.toggle('active', x === btn));
            if (window._lastData) renderPointsChart(window._lastData);
        });
    });

    document.getElementById('trophy-filters')?.addEventListener('click', event => {
        const btn = event.target.closest('[data-trophy-filter]');
        if (!btn || !window._lastData) return;
        currentTrophyFilter = btn.dataset.trophyFilter;
        renderTrophies(window._lastData.trophies);
    });

    document.querySelectorAll('[data-tourn-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
            currentTournFilter = btn.dataset.tournFilter;
            document.querySelectorAll('[data-tourn-filter]').forEach(x => x.classList.toggle('active', x === btn));
            if (window._lastData) renderTournamentTable(window._lastData.tournaments);
        });
    });

    initShareButton();
    initInstallPrompt();
    initScrollSpy();
}

async function initDashboard() {
    try {
        const data = await loadData();
        renderDashboard(data);
    } catch (_error) {
        const mh = document.getElementById('match-history-list');
        if (mh) mh.innerHTML = `<div class="empty-state">${escapeHTML(t('apiError'))}</div>`;
    } finally {
        setupInteractions();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    applyTranslations();
    initDashboard();
});