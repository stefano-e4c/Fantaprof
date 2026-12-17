// Dati demo: utenti, squadre, leghe, eventi di punteggio, notifiche e badge.
// Sono divisi in lotti: ogni lotto viene applicato una sola volta (tabella demo_seed),
// così si possono aggiungere nuovi lotti senza duplicare quelli già presenti.
// Per disattivarli impostare SEED_DEMO=false.
const bcrypt = require('bcryptjs');
const { checkAchievements } = require('../routes/achievements');

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'demo123';

// Squadre da 5 prof, entro il budget di 100 crediti.
// Eventi: [prof, evento, punti, giorni fa]
const BATCHES = [
  {
    name: 'v1',
    users: [
      { username: 'giulia', avatar: '🦊' },
      { username: 'marco', avatar: '🐻' },
      { username: 'sara', avatar: '🐱' },
      { username: 'luca', avatar: '🐸' },
    ],
    leagues: [
      { code: 'CLASSE3B', name: 'Classe 3B', description: 'Lega demo con le prime squadre', creator: 'giulia' },
    ],
    teams: [
      { owner: 'giulia', league: 'CLASSE3B', name: 'I Secchioni', captain: 'Prof. Rossi',
        profs: ['Prof. Rossi', 'Prof. Neri', 'Prof. Verdi', 'Prof. Blu', 'Prof. Viola'] },
      { owner: 'marco', league: 'CLASSE3B', name: 'Banco in Fondo', captain: 'Prof. Gialli',
        profs: ['Prof. Bianchi', 'Prof. Gialli', 'Prof. Rosa', 'Prof. Marrone', 'Prof. Blu'] },
      { owner: 'sara', league: 'CLASSE3B', name: 'Ricreazione FC', captain: 'Prof. Grigio',
        profs: ['Prof. Grigio', 'Prof. Turchese', 'Prof. Arancio', 'Prof. Verdi', 'Prof. Viola'] },
      { owner: 'luca', league: 'CLASSE3B', name: 'Prof Hunters', captain: 'Prof. Bianchi',
        profs: ['Prof. Rossi', 'Prof. Bianchi', 'Prof. Arancio', 'Prof. Rosa', 'Prof. Blu'] },
    ],
    events: [
      ['Prof. Rossi', 'Mette 10', 50, 9],
      ['Prof. Rossi', 'Battuta Boomer', -15, 7],
      ['Prof. Rossi', 'Risata', 10, 2],
      ['Prof. Bianchi', 'Fa Vedere un Video', 15, 8],
      ['Prof. Bianchi', 'Complimento', 10, 4],
      ['Prof. Bianchi', 'Arriva Tardi', -10, 1],
      ['Prof. Verdi', 'Assenza', 20, 6],
      ['Prof. Verdi', 'Se la Memoria non mi Inganna', -5, 3],
      ['Prof. Neri', 'Inciampa o Cade', 20, 5],
      ['Prof. Neri', 'Scrive alla Lavagna', 5, 2],
      ['Prof. Gialli', 'Gergo Giovanile', 15, 9],
      ['Prof. Gialli', 'Meme', 10, 6],
      ['Prof. Gialli', 'Nota di Merito', 35, 1],
      ['Prof. Blu', 'Capriola', 150, 4],
      ['Prof. Blu', 'Ritira Telefono', -15, 2],
      ['Prof. Rosa', 'Empatia', 20, 7],
      ['Prof. Rosa', 'Vestiti a Pois', -5, 3],
      ['Prof. Viola', 'Area Relax', 30, 5],
      ['Prof. Arancio', 'Esercitazione', 20, 8],
      ['Prof. Arancio', 'Rompe Qualcosa', -20, 4],
      ['Prof. Arancio', 'Correzione Immediata', 5, 1],
      ['Prof. Marrone', 'Litiga con un Alunno', 50, 6],
      ['Prof. Marrone', 'Mette Nota', -30, 6],
      ['Prof. Grigio', 'PC Sabotato', 5, 9],
      ['Prof. Grigio', 'Prof Influencer', 5, 5],
      ['Prof. Grigio', 'Dimentica Verifiche', 30, 2],
      ['Prof. Turchese', 'Esce Durante Verifica', 15, 7],
      ['Prof. Turchese', 'Verifica Giorno Dopo', -15, 3],
    ],
  },
  {
    name: 'v2',
    notify: true,
    users: [
      { username: 'chiara', avatar: '🦄' },
      { username: 'davide', avatar: '🐺' },
      { username: 'elena', avatar: '🐼' },
      { username: 'tommaso', avatar: '🦁' },
    ],
    leagues: [
      { code: 'CORRIDOB', name: 'Corridoio B', description: 'La lega di chi aspetta la campanella', creator: 'chiara' },
    ],
    members: [['admin', 'CORRIDOB']],
    teams: [
      { owner: 'admin', league: 'CLASSE3B', name: 'La Cattedra', captain: 'Prof. Neri',
        profs: ['Prof. Neri', 'Prof. Turchese', 'Prof. Gialli', 'Prof. Marrone', 'Prof. Rosa'] },
      { owner: 'tommaso', league: 'CLASSE3B', name: 'Campanella FC', captain: 'Prof. Grigio',
        profs: ['Prof. Rossi', 'Prof. Neri', 'Prof. Grigio', 'Prof. Verdi', 'Prof. Blu'] },
      { owner: 'chiara', league: 'CORRIDOB', name: 'Le Interrogate', captain: 'Prof. Blu',
        profs: ['Prof. Rossi', 'Prof. Grigio', 'Prof. Gialli', 'Prof. Viola', 'Prof. Blu'] },
      { owner: 'davide', league: 'CORRIDOB', name: 'Zaino Pesante', captain: 'Prof. Neri',
        profs: ['Prof. Neri', 'Prof. Bianchi', 'Prof. Arancio', 'Prof. Verdi', 'Prof. Rosa'] },
      { owner: 'elena', league: 'CORRIDOB', name: 'Gita Scolastica', captain: 'Prof. Marrone',
        profs: ['Prof. Turchese', 'Prof. Gialli', 'Prof. Marrone', 'Prof. Rosa', 'Prof. Viola'] },
    ],
    events: [
      ['Prof. Neri', 'Litiga con un Prof', 100, 3],
      ['Prof. Neri', 'Battuta Boomer', -15, 1],
      ['Prof. Turchese', 'Assenza', 20, 2],
      ['Prof. Turchese', 'Rompe Qualcosa', -20, 0],
      ['Prof. Marrone', 'Divulgatore d\'Oro', 20, 2],
      ['Prof. Marrone', 'Risata', 10, 0],
      ['Prof. Viola', 'Fa Vedere un Video', 15, 3],
      ['Prof. Viola', 'Veste Monocromo', 10, 1],
      ['Prof. Verdi', 'Caccia Nota', 25, 2],
      ['Prof. Grigio', 'Bagno Abolito', -15, 1],
      ['Prof. Rosa', 'Complimento', 10, 2],
      ['Prof. Rosa', 'Meme', 10, 0],
      ['Prof. Bianchi', 'Esercitazione', 20, 1],
      ['Prof. Gialli', 'Arriva Tardi', -10, 0],
      ['Prof. Arancio', 'Mette 10', 50, 1],
      ['Prof. Rossi', 'Ritira Telefono', -15, 0],
    ],
  },
];

function applyBatch(db, batch, adminId, hashed) {
  const userIds = { admin: adminId };
  for (const u of batch.users) {
    const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(u.username);
    userIds[u.username] = existing
      ? existing.id
      : db.prepare('INSERT INTO users (username, email, password, avatar) VALUES (?, ?, ?, ?)')
          .run(u.username, `${u.username}@demo.fantaprof.it`, hashed, u.avatar).lastInsertRowid;
  }
  const userId = (name) => userIds[name]
    ?? db.prepare('SELECT id FROM users WHERE username = ?').get(name)?.id;

  for (const l of batch.leagues) {
    if (!db.prepare('SELECT 1 FROM leagues WHERE code = ?').get(l.code)) {
      db.prepare('INSERT INTO leagues (name, code, description, creator_id, is_public) VALUES (?, ?, ?, ?, 1)')
        .run(l.name, l.code, l.description, userId(l.creator));
    }
  }
  const leagueId = (code) => db.prepare('SELECT id FROM leagues WHERE code = ?').get(code).id;
  const addMember = db.prepare('INSERT OR IGNORE INTO league_members (league_id, user_id) VALUES (?, ?)');
  for (const [user, code] of batch.members || []) addMember.run(leagueId(code), userId(user));

  const profId = (name) => {
    const prof = db.prepare('SELECT id FROM professors WHERE name = ?').get(name);
    if (!prof) throw new Error(`Professore demo non trovato: ${name}`);
    return prof.id;
  };

  const insertTeamProf = db.prepare('INSERT INTO team_professors (team_id, professor_id, is_captain) VALUES (?, ?, ?)');
  for (const t of batch.teams) {
    const owner = userId(t.owner);
    const lid = leagueId(t.league);
    addMember.run(lid, owner);
    if (db.prepare('SELECT 1 FROM teams WHERE user_id = ? AND name = ?').get(owner, t.name)) continue;
    const teamId = db.prepare('INSERT INTO teams (name, user_id, league_id) VALUES (?, ?, ?)')
      .run(t.name, owner, lid).lastInsertRowid;
    for (const p of t.profs) insertTeamProf.run(teamId, profId(p), p === t.captain ? 1 : 0);
  }

  const insertEvent = db.prepare(`
    INSERT INTO score_events (professor_id, event_name, points, admin_id, created_at)
    VALUES (?, ?, ?, ?, datetime('now', ?))
  `);
  const addScore = db.prepare('UPDATE professors SET score = score + ? WHERE id = ?');
  const teamsWithProf = db.prepare(`
    SELECT t.user_id, tp.is_captain FROM team_professors tp
    JOIN teams t ON tp.team_id = t.id WHERE tp.professor_id = ?
  `);
  const insertNotification = db.prepare(`
    INSERT INTO notifications (user_id, type, title, message, data, created_at)
    VALUES (?, 'score', ?, ?, ?, datetime('now', ?))
  `);
  for (const [prof, eventName, points, daysAgo] of batch.events) {
    const id = profId(prof);
    const when = `-${daysAgo} days`;
    insertEvent.run(id, eventName, points, adminId, when);
    addScore.run(points, id);
    if (!batch.notify) continue;
    for (const team of teamsWithProf.all(id)) {
      const earned = team.is_captain ? points * 2 : points;
      insertNotification.run(
        team.user_id,
        points > 0 ? '📈 Punti Guadagnati!' : '📉 Punti Persi!',
        `${prof} ha fatto "${eventName}" (${earned > 0 ? '+' : ''}${earned} punti${team.is_captain ? ' x2 capitano!' : ''})`,
        JSON.stringify({ profId: id, points: earned }),
        when
      );
    }
  }
}

function seedDemoData(db) {
  if (process.env.SEED_DEMO === 'false') return;

  db.exec('CREATE TABLE IF NOT EXISTS demo_seed (name TEXT PRIMARY KEY, applied_at DATETIME DEFAULT CURRENT_TIMESTAMP)');
  // Il lotto v1 è stato pubblicato prima della tabella demo_seed: se le sue squadre esistono, è già applicato
  if (db.prepare("SELECT 1 FROM teams WHERE name = 'I Secchioni'").get()) {
    db.prepare("INSERT OR IGNORE INTO demo_seed (name) VALUES ('v1')").run();
  }

  const pending = BATCHES.filter(b => !db.prepare('SELECT 1 FROM demo_seed WHERE name = ?').get(b.name));
  if (pending.length === 0) return;

  const adminId = db.prepare("SELECT id FROM users WHERE username = 'admin'").get().id;
  const hashed = bcrypt.hashSync(DEMO_PASSWORD, 10);
  const noSocket = { to: () => ({ emit() {} }) };

  db.transaction(() => {
    for (const batch of pending) {
      applyBatch(db, batch, adminId, hashed);
      db.prepare('INSERT INTO demo_seed (name) VALUES (?)').run(batch.name);
    }
    // Sblocca i badge (prima squadra, lega, punteggi...) per tutti gli utenti con squadre
    for (const { user_id } of db.prepare('SELECT DISTINCT user_id FROM teams').all()) {
      checkAchievements(db, noSocket, user_id);
    }
  })();

  console.log(`Dati demo applicati: ${pending.map(b => b.name).join(', ')}`);
}

module.exports = { seedDemoData };
