import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Crown, Wallet, Zap, ChevronRight, TrendingUp, TrendingDown } from 'lucide-react';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import { getRules } from '../utils/api';

const BONUS_TIERS = [
  { label: 'Leggendari', hint: 'Rarissimi, cambiano la classifica', min: 100 },
  { label: 'Pesanti', hint: 'Valgono una giornata', min: 30 },
  { label: 'Quotidiani', hint: 'Succedono spesso, si sommano', min: 0 },
];

const MALUS_TIERS = [
  { label: 'Disastri', hint: 'Fanno male davvero', min: 30 },
  { label: 'Fastidi', hint: 'Si fanno sentire', min: 15 },
  { label: 'Scivoloni', hint: 'Piccole perdite', min: 0 },
];

const groupByTier = (events, tiers) => {
  const groups = tiers.map(t => ({ ...t, events: [] }));
  for (const e of events) {
    const abs = Math.abs(e.points);
    groups.find(g => abs >= g.min).events.push(e);
  }
  return groups.filter(g => g.events.length > 0);
};

const formatPoints = (p) => `${p > 0 ? '+' : ''}${p}`;

const Step = ({ n, icon: Icon, title, text, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="card rules-step"
  >
    <div className="rules-step-top">
      <span className="rules-step-num" style={{ background: color }}>{n}</span>
      <Icon size={22} style={{ color: 'var(--text-muted)' }} />
    </div>
    <h3>{title}</h3>
    <p>{text}</p>
  </motion.div>
);

const EventCard = ({ event, captain, multiplier, index }) => {
  const isBonus = event.points > 0;
  const shown = captain ? event.points * multiplier : event.points;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ delay: Math.min(index * 0.02, 0.3) }}
      className={`card rules-event ${isBonus ? 'is-bonus' : 'is-malus'}`}
    >
      <span className="rules-event-emoji">{event.emoji}</span>
      <div className="rules-event-body">
        <h4>{event.name}</h4>
        <p>{event.description}</p>
      </div>
      <div className="rules-event-points">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={shown}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="rules-points-pill"
          >
            {formatPoints(shown)}
          </motion.span>
        </AnimatePresence>
        {captain && <span className="rules-points-note">{formatPoints(event.points)} ×{multiplier}</span>}
      </div>
    </motion.div>
  );
};

const Rules = () => {
  const [rules, setRules] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('bonus');
  const [query, setQuery] = useState('');
  const [captain, setCaptain] = useState(false);

  useEffect(() => {
    getRules()
      .then(res => setRules(res.data))
      .catch(err => console.error('Failed to load rules:', err))
      .finally(() => setLoading(false));
  }, []);

  const groups = useMemo(() => {
    if (!rules) return [];
    const q = query.trim().toLowerCase();
    const list = rules[tab].filter(e =>
      !q || e.name.toLowerCase().includes(q) || e.description.toLowerCase().includes(q)
    );
    return groupByTier(list, tab === 'bonus' ? BONUS_TIERS : MALUS_TIERS);
  }, [rules, tab, query]);

  if (loading) {
    return (
      <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>Caricamento...</p>
      </div>
    );
  }

  if (!rules) {
    return (
      <div className="page">
        <Header title="Regole" />
        <div className="empty-state">
          <span className="emoji">😵</span>
          <h3>Regole non disponibili</h3>
          <p>Riprova tra poco.</p>
        </div>
        <BottomNav />
      </div>
    );
  }

  const mult = rules.captainMultiplier;
  const best = rules.bonus.find(e => e.code === 'capriola') || rules.bonus[0];
  const worst = rules.malus[0];
  let cardIndex = 0;

  return (
    <div className="page">
      <Header title="Regole" />

      <div className="container rules-page">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rules-hero"
        >
          <span className="rules-hero-emoji animate-float">📖</span>
          <h2 className="rules-title">Come si fanno punti</h2>
          <p>I tuoi prof fanno cose in classe. Tu incassi.</p>
        </motion.div>

        {/* How it works */}
        <div className="rules-steps">
          <Step n={1} icon={Wallet} delay={0.05} color="var(--gradient-primary)"
            title={`Scegli ${rules.teamSize} prof`}
            text={`Hai ${rules.budget} crediti: ogni prof ha un costo, i più forti costano di più.`} />
          <Step n={2} icon={Crown} delay={0.1} color="var(--gradient-secondary)"
            title="Nomina il capitano"
            text={`Tutti i punti del capitano valgono ×${mult}: bonus e malus.`} />
          <Step n={3} icon={Zap} delay={0.15} color="var(--gradient-accent)"
            title="Loro agiscono, tu incassi"
            text="Quando un prof fa qualcosa, l'admin lo registra e i punti arrivano subito con una notifica." />
        </div>

        {/* Formula */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card rules-formula"
        >
          <p className="rules-label">Il punteggio della tua squadra</p>
          <div className="rules-formula-line">
            <span className="rules-chip">Punti degli altri {rules.teamSize - 1} prof</span>
            <span className="rules-op">+</span>
            <span className="rules-chip rules-chip-captain"><Crown size={14} /> capitano ×{mult}</span>
          </div>
          {best && worst && (
            <div className="rules-examples">
              <div className="rules-example">
                <TrendingUp size={18} style={{ color: 'var(--success)', flexShrink: 0 }} />
                <span>Il tuo capitano fa <b>{best.emoji} {best.name}</b>: {formatPoints(best.points)} ×{mult} = <b className="pos">{formatPoints(best.points * mult)}</b></span>
              </div>
              <div className="rules-example">
                <TrendingDown size={18} style={{ color: 'var(--danger)', flexShrink: 0 }} />
                <span>Ma se fa <b>{worst.emoji} {worst.name}</b>: {formatPoints(worst.points)} ×{mult} = <b className="neg">{formatPoints(worst.points * mult)}</b></span>
              </div>
            </div>
          )}
        </motion.div>

        {/* Events */}
        <div className="rules-section-head">
          <h3>Tutti gli eventi</h3>
          <span>{rules.bonus.length + rules.malus.length} modi per vincere (o perdere)</span>
        </div>

        <div className="rules-events">
        <div className="rules-controls">
          <div className="rules-tabs" role="tablist">
            {['bonus', 'malus'].map(t => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                className={`rules-tab ${tab === t ? 'active' : ''} ${t}`}
                onClick={() => setTab(t)}
              >
                {tab === t && <motion.span layoutId="rules-tab-bg" className="rules-tab-bg" />}
                <span className="rules-tab-text">
                  {t === 'bonus' ? '📈 Bonus' : '📉 Malus'} <small>{rules[t].length}</small>
                </span>
              </button>
            ))}
          </div>

          <div className="rules-search">
            <Search size={16} />
            <input
              className="input"
              placeholder="Cerca un evento…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>

          <button
            className={`rules-toggle ${captain ? 'on' : ''}`}
            onClick={() => setCaptain(c => !c)}
            aria-pressed={captain}
          >
            <Crown size={16} />
            Vista capitano ×{mult}
            <span className="rules-switch"><span /></span>
          </button>
        </div>

        {groups.length === 0 ? (
          <div className="empty-state" style={{ padding: '40px 20px' }}>
            <span className="emoji">🔍</span>
            <h3>Nessun evento trovato</h3>
            <p>Prova con un'altra parola.</p>
          </div>
        ) : (
          groups.map(group => (
            <div key={`${tab}-${group.label}`} className="rules-tier">
              <div className="rules-tier-head">
                <h4>{group.label}</h4>
                <span>{group.hint}</span>
              </div>
              <div className="rules-grid">
                <AnimatePresence>
                  {group.events.map(event => (
                    <EventCard
                      key={event.code}
                      event={event}
                      captain={captain}
                      multiplier={mult}
                      index={cardIndex++}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))
        )}
        </div>

        {/* Badges */}
        {rules.achievements?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card rules-badges"
          >
            <div className="rules-badges-head">
              <div>
                <h3>🎖️ E poi ci sono i badge</h3>
                <p>Traguardi da sbloccare giocando: ognuno ha il suo premio in punti.</p>
              </div>
              <Link to="/achievements" className="btn btn-outline rules-badges-link">
                Vedi tutti <ChevronRight size={16} />
              </Link>
            </div>
            <div className="rules-badges-row">
              {rules.achievements.map(a => (
                <div key={a.code} className="rules-badge" title={a.description}>
                  <span>{a.icon}</span>
                  <b>{a.name}</b>
                  <small>{a.description}</small>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* FAQ */}
        <div className="rules-faq">
          <h3>Domande veloci</h3>
          {[
            ['Chi assegna i punti?', "L'admin: quando un prof fa qualcosa in classe, lo registra e tutte le squadre con quel prof ricevono i punti."],
            ['Il punteggio può scendere?', 'Sì: i malus tolgono punti, e se colpiscono il capitano tolgono il doppio. Scegli bene!'],
            ['Come funziona la classifica di una lega?', 'Ogni squadra della lega è ordinata per punteggio totale, aggiornato in tempo reale.'],
          ].map(([q, a]) => (
            <details key={q} className="card rules-faq-item">
              <summary>{q}<ChevronRight size={18} /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default Rules;
