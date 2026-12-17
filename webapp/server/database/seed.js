// Dati demo: utenti, squadre, una lega ed eventi di punteggio.
// Vengono creati all'avvio solo se non esiste ancora nessuna squadra.
// Per disattivarli impostare SEED_DEMO=false.
const bcrypt = require('bcryptjs');

const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'demo123';

const DEMO_USERS = [
  { username: 'giulia', avatar: '🦊' },
  { username: 'marco', avatar: '🐻' },
  { username: 'sara', avatar: '🐱' },
  { username: 'luca', avatar: '🐸' },
];

// Squadre da 5 prof, entro il budget di 100 crediti
const DEMO_TEAMS = [
  { owner: 'giulia', name: 'I Secchioni', captain: 'Prof. Rossi',
    profs: ['Prof. Rossi', 'Prof. Neri', 'Prof. Verdi', 'Prof. Blu', 'Prof. Viola'] },
  { owner: 'marco', name: 'Banco in Fondo', captain: 'Prof. Gialli',
    profs: ['Prof. Bianchi', 'Prof. Gialli', 'Prof. Rosa', 'Prof. Marrone', 'Prof. Blu'] },
  { owner: 'sara', name: 'Ricreazione FC', captain: 'Prof. Grigio',
    profs: ['Prof. Grigio', 'Prof. Turchese', 'Prof. Arancio', 'Prof. Verdi', 'Prof. Viola'] },
  { owner: 'luca', name: 'Prof Hunters', captain: 'Prof. Bianchi',
    profs: ['Prof. Rossi', 'Prof. Bianchi', 'Prof. Arancio', 'Prof. Rosa', 'Prof. Blu'] },
];

// [prof, evento, punti, giorni fa]
const DEMO_EVENTS = [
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
];

function seedDemoData(db) {
  if (process.env.SEED_DEMO === 'false') return;

  const teamCount = db.prepare('SELECT COUNT(*) as count FROM teams').get().count;
  if (teamCount > 0) return;

  const admin = db.prepare("SELECT id FROM users WHERE username = 'admin'").get();
  const profId = (name) => {
    const prof = db.prepare('SELECT id FROM professors WHERE name = ?').get(name);
    if (!prof) throw new Error(`Professore demo non trovato: ${name}`);
    return prof.id;
  };

  const seed = db.transaction(() => {
    const hashed = bcrypt.hashSync(DEMO_PASSWORD, 10);
    const userIds = {};
    for (const u of DEMO_USERS) {
      const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(u.username);
      userIds[u.username] = existing
        ? existing.id
        : db.prepare('INSERT INTO users (username, email, password, avatar) VALUES (?, ?, ?, ?)')
            .run(u.username, `${u.username}@demo.fantaprof.it`, hashed, u.avatar).lastInsertRowid;
    }

    let league = db.prepare("SELECT id FROM leagues WHERE code = 'CLASSE3B'").get();
    if (!league) {
      const id = db.prepare(`
        INSERT INTO leagues (name, code, description, creator_id, is_public)
        VALUES (?, 'CLASSE3B', ?, ?, 1)
      `).run('Classe 3B', 'Lega demo con le prime squadre', userIds.giulia).lastInsertRowid;
      league = { id };
    }

    const addMember = db.prepare('INSERT OR IGNORE INTO league_members (league_id, user_id) VALUES (?, ?)');
    const insertTeam = db.prepare('INSERT INTO teams (name, user_id, league_id) VALUES (?, ?, ?)');
    const insertTeamProf = db.prepare('INSERT INTO team_professors (team_id, professor_id, is_captain) VALUES (?, ?, ?)');

    for (const t of DEMO_TEAMS) {
      const userId = userIds[t.owner];
      addMember.run(league.id, userId);
      const teamId = insertTeam.run(t.name, userId, league.id).lastInsertRowid;
      for (const p of t.profs) {
        insertTeamProf.run(teamId, profId(p), p === t.captain ? 1 : 0);
      }
    }

    const insertEvent = db.prepare(`
      INSERT INTO score_events (professor_id, event_name, points, admin_id, created_at)
      VALUES (?, ?, ?, ?, datetime('now', ?))
    `);
    const addScore = db.prepare('UPDATE professors SET score = score + ? WHERE id = ?');
    for (const [prof, eventName, points, daysAgo] of DEMO_EVENTS) {
      const id = profId(prof);
      insertEvent.run(id, eventName, points, admin.id, `-${daysAgo} days`);
      addScore.run(points, id);
    }
  });

  seed();
  console.log(`Dati demo creati: ${DEMO_TEAMS.length} squadre nella lega "Classe 3B"`);
}

module.exports = { seedDemoData };
