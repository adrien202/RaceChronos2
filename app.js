(function () {
  const STORAGE_KEY = 'rc2-players';

  const playerSelect = document.getElementById('playerSelect');
  const playerNameInput = document.getElementById('playerNameInput');
  const gameSelect = document.getElementById('gameSelect');
  const rallySelect = document.getElementById('rallySelect');
  const stageSelect = document.getElementById('stageSelect');
  const minInput = document.getElementById('minInput');
  const secInput = document.getElementById('secInput');
  const msInput = document.getElementById('msInput');
  const formError = document.getElementById('formError');
  const playersBody = document.getElementById('playersBody');
  const playersEmpty = document.getElementById('playersEmpty');
  const leaderboardBody = document.getElementById('leaderboardBody');
  const leaderboardEmpty = document.getElementById('leaderboardEmpty');

  function loadPlayers() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }

  function savePlayers(players) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
  }

  function parseTime(text) {
    // Normalize: commas -> dots, rally notation 1'42"35 / 1'42.35 -> 1:42.35
    const t = text.trim().replace(/,/g, '.').replace(/['\u2019]/g, ':').replace(/"/g, '.');
    // M:SS or M:SS.CS or M:SS:CS (colon as decimal separator like RaceChronos)
    const m = t.match(/^(\d{1,2}):(\d{1,2})(?:[.:](\d{1,3}))?$/);
    if (m) {
      const mm = parseInt(m[1]);
      const ss = parseInt(m[2]);
      if (ss >= 60) return null;
      const frac = m[3] ? parseFloat('0.' + m[3]) : 0;
      return mm * 60 + ss + frac;
    }
    // Digits-only shorthand mmsscc: 14235 -> 1:42.35, 4235 -> 42.35 (takes priority over plain seconds)
    if (/^\d{4,6}$/.test(t)) {
      const cs = parseInt(t.slice(-2));
      const ss = parseInt(t.slice(-4, -2));
      const mm = parseInt(t.slice(0, -4)) || 0; // 4 digits: no minutes
      if (ss < 60) return mm * 60 + ss + cs / 100;
      // seconds field impossible -> fall back to plain seconds (e.g. 17590)
    }
    // Plain seconds: 102.35
    if (/^\d+(?:\.\d+)?$/.test(t)) return parseFloat(t);
    return null;
  }

  function formatMs(ms) {
    // ms is an integer number of milliseconds; display m:ss.mmm with full 3-digit precision (never rounded up)
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor(ms / 1000) % 60;
    const millis = ms % 1000;
    return `${mins}:${String(secs).padStart(2, '0')}.${String(millis).padStart(3, '0')}`;
  }

  function toMs(seconds) {
    // Snap float seconds to whole ms (inputs are exact to 1/1000; this only absorbs float representation noise)
    return Math.round(seconds * 1000);
  }

  function formatTime(seconds) {
    return formatMs(toMs(seconds));
  }

  function populatePlayer() {
    playerSelect.innerHTML = '';
    loadPlayers().forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.name;
      opt.textContent = p.name;
      playerSelect.appendChild(opt);
    });
  }

  function populateGame() {
    gameSelect.innerHTML = '';
    Object.keys(TRACKS).forEach(g => {
      const opt = document.createElement('option');
      opt.value = g;
      opt.textContent = g;
      gameSelect.appendChild(opt);
    });
    populateRally();
  }

  function populateRally() {
    const game = gameSelect.value;
    rallySelect.innerHTML = '';
    Object.keys(TRACKS[game]).forEach(r => {
      const opt = document.createElement('option');
      opt.value = r;
      opt.textContent = r;
      rallySelect.appendChild(opt);
    });
    populateStage();
  }

  function populateStage() {
    const game = gameSelect.value;
    const rally = rallySelect.value;
    stageSelect.innerHTML = '';
    TRACKS[game][rally].forEach(s => {
      const opt = document.createElement('option');
      opt.value = s;
      opt.textContent = s;
      stageSelect.appendChild(opt);
    });
  }

  gameSelect.addEventListener('change', populateRally);
  rallySelect.addEventListener('change', populateStage);

  document.getElementById('addPlayerForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const name = playerNameInput.value.trim();
    if (!name) {
      formError.textContent = 'Saisissez un nom de joueur.';
      return;
    }
    formError.textContent = '';
    const players = loadPlayers();
    players.push({ name: name, entries: [] });
    savePlayers(players);
    populatePlayer();
    render();
    playerNameInput.value = '';
  });

  function saveTimeFromFields() {
    const minRaw = minInput.value.trim();
    const secRaw = secInput.value.trim();
    const msRaw = msInput.value.trim();
    // type=number: browsers blank .value on invalid content (e.g. "1e2") — catch that explicitly
    const badInput = [minInput, secInput, msInput].some(el => el.validity && el.validity.badInput);
    const minOk = /^(\d{1,2})?$/.test(minRaw);
    const secOk = /^(\d{1,2})?$/.test(secRaw);
    const msOk = /^(\d{1,3})?$/.test(msRaw);
    const min = minRaw === '' ? 0 : parseInt(minRaw);
    const sec = secRaw === '' ? 0 : parseInt(secRaw);
    // 1 digit -> tenths, 2 -> hundredths, 3 -> thousandths; empty -> 0
    const frac = msRaw === '' ? 0 : parseFloat('0.' + msRaw);
    const seconds = min * 60 + sec + frac;
    if (badInput || !minOk || !secOk || !msOk || sec > 59 || min > 99 || !(seconds > 0)) {
      formError.textContent = 'Chiffres uniquement : minutes 0-99, secondes 0-59, ms optionnel (35 = 0,35 ; 350 = 0,350).';
      return false;
    }
    formError.textContent = '';
    const players = loadPlayers();
    const p = players.find(p => p.name === playerSelect.value);
    if (!p) {
      formError.textContent = 'Sélectionnez un joueur dans la liste.';
      return false;
    }
    p.entries.push({
      game: gameSelect.value,
      rally: rallySelect.value,
      stage: stageSelect.value,
      seconds: seconds,
      date: new Date().toISOString().slice(0, 10)
    });
    savePlayers(players);
    minInput.value = '';
    secInput.value = '';
    msInput.value = '';
    render();
    return true;
  }

  document.getElementById('timeForm').addEventListener('submit', function (e) {
    e.preventDefault();
    saveTimeFromFields();
  });

  // Enter chains focus: minutes -> seconds -> ms -> save (and back to minutes)
  const isEnter = function (e) { return e.code === 'Enter' || e.key === 'Enter' || e.key === '\r'; };
  [[minInput, secInput], [secInput, msInput]].forEach(function (pair) {
    pair[0].addEventListener('keydown', function (e) {
      if (isEnter(e)) {
        e.preventDefault();
        pair[1].focus();
      }
    });
  });
  msInput.addEventListener('keydown', function (e) {
    if (isEnter(e)) {
      e.preventDefault();
      if (saveTimeFromFields()) minInput.focus(); // on error, stay on ms to fix it
    }
  });

  function renderLeaderboard(players) {
    leaderboardBody.innerHTML = '';
    if (players.length === 0) {
      leaderboardEmpty.textContent = 'Aucun joueur pour l’instant — le classement est vide.';
      leaderboardEmpty.style.display = 'block';
      return;
    }
    leaderboardEmpty.style.display = 'none';
    // Leader = most special tests registered (hot seat). Ties broken by lowest total time, then name.
    const ranked = players
      .map(p => ({ name: p.name, count: p.entries.length, totalMs: p.entries.reduce((s, e) => s + toMs(e.seconds), 0) }))
      .sort((a, b) => b.count - a.count || a.totalMs - b.totalMs || a.name.localeCompare(b.name));
    ranked.forEach((r, i) => {
      const row = document.createElement('div');
      row.className = 'leaderboard-row' + (i === 0 ? ' leader-row' : '');
      const rank = document.createElement('span');
      rank.className = 'rank';
      rank.textContent = `${i + 1}.`;
      row.appendChild(rank);
      const name = document.createElement('span');
      name.textContent = r.name;
      row.appendChild(name);
      if (i === 0) {
        const cup = document.createElement('span');
        cup.className = 'cup';
        cup.textContent = '\u{1F3C6}'; // golden cup
        row.appendChild(cup);
        const seat = document.createElement('span');
        seat.className = 'hotseat';
        seat.textContent = 'siège du leader';
        row.appendChild(seat);
      }
      const count = document.createElement('span');
      count.className = 'count';
      count.textContent = `${r.count} spéciale${r.count === 1 ? '' : 's'}`;
      row.appendChild(count);
      const total = document.createElement('span');
      total.className = 'total';
      total.textContent = `Total : ${formatMs(r.totalMs)}`;
      row.appendChild(total);
      leaderboardBody.appendChild(row);
    });
  }

  function render() {
    const players = loadPlayers();
    renderLeaderboard(players);
    playersBody.innerHTML = '';
    if (players.length === 0) {
      playersEmpty.textContent = 'Aucun joueur pour l’instant. Ajoutez un joueur ci-dessus.';
      playersEmpty.style.display = 'block';
      return;
    }
    playersEmpty.style.display = 'none';
    players.forEach((p, i) => {
      const card = document.createElement('div');
      card.className = 'player-card';

      const header = document.createElement('div');
      const h3 = document.createElement('h3');
      h3.textContent = p.name;
      header.appendChild(h3);
      const totalDiv = document.createElement('div');
      totalDiv.className = 'player-total';
      const totalMs = p.entries.reduce((sum, e) => sum + toMs(e.seconds), 0);
      totalDiv.textContent = `Total : ${formatMs(totalMs)} (${p.entries.length} temps)`;
      header.appendChild(totalDiv);
      card.appendChild(header);

      p.entries.forEach((e, j) => {
        const row = document.createElement('div');
        row.className = 'entry-row';
        [e.game, e.rally, e.stage, formatTime(e.seconds), e.date].forEach(c => {
          const span = document.createElement('span');
          span.textContent = c;
          row.appendChild(span);
        });
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.textContent = 'Modifier';
        editBtn.addEventListener('click', () => {
          const newSecs = parseTime(prompt('Saisissez le nouveau temps (secondes ou M:SS.MS) :'));
          if (newSecs !== null && newSecs > 0) {
            e.seconds = newSecs;
            savePlayers(players);
            render();
          }
        });
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.textContent = 'Supprimer';
        delBtn.addEventListener('click', () => {
          if (confirm('Supprimer ce temps ?')) {
            p.entries.splice(j, 1);
            savePlayers(players);
            render();
          }
        });
        row.appendChild(editBtn);
        row.appendChild(delBtn);
        card.appendChild(row);
      });

      const delPlayerBtn = document.createElement('button');
      delPlayerBtn.type = 'button';
      delPlayerBtn.textContent = 'Supprimer le joueur';
      delPlayerBtn.addEventListener('click', () => {
        if (confirm('Supprimer ce joueur et tous ses temps ?')) {
          players.splice(i, 1);
          savePlayers(players);
          populatePlayer();
          render();
        }
      });
      card.appendChild(delPlayerBtn);
      playersBody.appendChild(card);
    });
  }

  populateGame();
  populatePlayer();
  render();
})();