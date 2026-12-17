// Regole del gioco ed eventi di punteggio, condivisi tra admin e pagina Regole.

const BUDGET = 100;
const TEAM_SIZE = 5;
const CAPTAIN_MULTIPLIER = 2;

const SCORING_EVENTS = {
  // BONUS (positive)
  'assenza': { name: 'Assenza', points: 20, emoji: '🏖️', description: 'Il prof non si presenta e l\'ora salta.' },
  'area_relax': { name: 'Area Relax', points: 30, emoji: '😴', description: 'Lezione sospesa: si chiacchiera, si riposa, nessuno spiega.' },
  'parolaccia': { name: 'Parolaccia', points: 30, emoji: '🤬', description: 'Gli scappa una parolaccia davanti alla classe.' },
  'gergo_giovanile': { name: 'Gergo Giovanile', points: 15, emoji: '🗣️', description: 'Prova a parlare come voi: "bro", "cringe", "slay"…' },
  'lavagna': { name: 'Scrive alla Lavagna', points: 5, emoji: '📝', description: 'Usa la lavagna per spiegare.' },
  'correzione_immediata': { name: 'Correzione Immediata', points: 5, emoji: '✅', description: 'Riconsegna la verifica corretta in tempi record.' },
  'malore': { name: 'Malore in Classe', points: 200, emoji: '🏥', description: 'Si sente male durante la lezione. L\'evento più raro del gioco.' },
  'complimento': { name: 'Complimento', points: 10, emoji: '💕', description: 'Fa un complimento sincero alla classe o a uno studente.' },
  'pc_sabotato': { name: 'PC Sabotato', points: 5, emoji: '💻', description: 'Il computer o il proiettore non collabora.' },
  'inciampa': { name: 'Inciampa o Cade', points: 20, emoji: '🤸', description: 'Inciampa, scivola o perde l\'equilibrio (senza farsi male).' },
  'video': { name: 'Fa Vedere un Video', points: 15, emoji: '🎬', description: 'La lezione diventa un video da guardare.' },
  'risata': { name: 'Risata', points: 10, emoji: '😂', description: 'Ride di gusto insieme alla classe.' },
  'esercitazione': { name: 'Esercitazione', points: 20, emoji: '📚', description: 'Al posto della spiegazione, ora di esercizi.' },
  'monocromo': { name: 'Veste Monocromo', points: 10, emoji: '👔', description: 'Vestito da capo a piedi di un solo colore (tranne il nero).' },
  'litiga_prof': { name: 'Litiga con un Prof', points: 100, emoji: '🥊', description: 'Discussione accesa con un collega, possibilmente in corridoio.' },
  'litiga_alunno': { name: 'Litiga con un Alunno', points: 50, emoji: '😤', description: 'Botta e risposta acceso con uno studente.' },
  'meme': { name: 'Meme', points: 10, emoji: '🐸', description: 'Cita o mostra un meme durante la lezione.' },
  'divulgatore': { name: 'Divulgatore d\'Oro', points: 20, emoji: '🎓', description: 'Spiega così bene che tutti capiscono al primo colpo.' },
  'influencer': { name: 'Prof Influencer', points: 5, emoji: '📱', description: 'Parla dei suoi social o li usa in classe.' },
  'empatia': { name: 'Empatia', points: 20, emoji: '🤗', description: 'Capisce un momento difficile e viene incontro alla classe.' },
  'esce_verifica': { name: 'Esce Durante Verifica', points: 15, emoji: '🚪', description: 'Lascia l\'aula durante un compito in classe.' },
  'nota_merito': { name: 'Nota di Merito', points: 35, emoji: '🌟', description: 'Scrive una nota positiva sul registro.' },
  'capriola': { name: 'Capriola', points: 150, emoji: '🤸‍♂️', description: 'Fa una capriola (o un gesto atletico memorabile) in classe.' },
  'dimentica_verifiche': { name: 'Dimentica Verifiche', points: 30, emoji: '🤷', description: 'Si dimentica di portare le verifiche corrette, con calma.' },
  'caccia_nota': { name: 'Caccia Nota', points: 25, emoji: '📜', description: 'Toglie o annulla una nota già messa.' },
  'mette_10': { name: 'Mette 10', points: 50, emoji: '💯', description: 'Assegna un 10 pieno.' },

  // MALUS (negative)
  'sbaglia': { name: 'Sbaglia', points: -10, emoji: '❌', description: 'Commette un errore evidente nella spiegazione.' },
  'arriva_tardi': { name: 'Arriva Tardi', points: -10, emoji: '⏰', description: 'Entra in aula in ritardo.' },
  'verifica_giorno_dopo': { name: 'Verifica Giorno Dopo', points: -15, emoji: '😱', description: 'Annuncia una verifica per il giorno dopo.' },
  'battuta_boomer': { name: 'Battuta Boomer', points: -15, emoji: '🧓', description: 'Una battuta che fa ridere solo lui.' },
  'mette_nota': { name: 'Mette Nota', points: -30, emoji: '📋', description: 'Scrive una nota disciplinare sul registro.' },
  'dimentica_verifiche_malus': { name: 'Dimentica Verifiche (con panico)', points: -20, emoji: '😰', description: 'Dimentica le verifiche e va nel panico.' },
  'pois': { name: 'Vestiti a Pois', points: -5, emoji: '🔴', description: 'Si presenta con un capo a pois.' },
  'assenza_supplente': { name: 'Assenza con Supplente', points: -10, emoji: '👤', description: 'È assente, ma arriva il supplente: niente ora libera.' },
  'insulta': { name: 'Insulta', points: -10, emoji: '😠', description: 'Offende uno studente o la classe.' },
  'mette_ritardo': { name: 'Mette Ritardo', points: -5, emoji: '⌛', description: 'Segna un ritardo sul registro.' },
  'ritardo_pochi_min': { name: 'Ritardo di Pochi Minuti', points: -20, emoji: '⏱️', description: 'Segna il ritardo anche per pochi minuti.' },
  'fuoriclasse': { name: 'Fuoriclasse', points: -5, emoji: '🚶', description: 'Manda uno studente fuori dalla classe.' },
  'bagno_abolito': { name: 'Bagno Abolito', points: -15, emoji: '🚽', description: 'Non lascia andare in bagno.' },
  'nota_ingiusta': { name: 'Nota Ingiusta', points: -30, emoji: '😡', description: 'Mette una nota che la classe ritiene ingiusta.' },
  'memoria': { name: 'Se la Memoria non mi Inganna', points: -5, emoji: '🧠', description: 'Usa il suo intercalare preferito.' },
  'total_black': { name: 'Total Black', points: -10, emoji: '🖤', description: 'Vestito completamente di nero.' },
  'ritira_tel': { name: 'Ritira Telefono', points: -15, emoji: '📵', description: 'Sequestra un telefono.' },
  'rompe': { name: 'Rompe Qualcosa', points: -20, emoji: '💥', description: 'Rompe un oggetto in aula.' },
  'non_mette_nota': { name: 'Non Mette Nota a ZIC', points: -100, emoji: '🤐', description: 'Avrebbe dovuto mettere la nota a ZIC… e invece no.' },
};

const listEvents = () => {
  const events = Object.entries(SCORING_EVENTS).map(([code, event]) => ({ code, ...event }));
  return {
    bonus: events.filter(e => e.points > 0).sort((a, b) => b.points - a.points),
    malus: events.filter(e => e.points < 0).sort((a, b) => a.points - b.points),
  };
};

module.exports = { BUDGET, TEAM_SIZE, CAPTAIN_MULTIPLIER, SCORING_EVENTS, listEvents };
