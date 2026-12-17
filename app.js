(function () {
  const STORAGE_KEY = 'rc2-entries';

  const gameSelect = document.getElementById('gameSelect');
  const rallySelect = document.getElementById('rallySelect');
  const stageSelect = document.getElementById('stageSelect');
  const timeInput = document.getElementById('timeInput');
  const formError = document.getElementById('formError');
  const entriesBody = document.getElementById('entriesBody');
  const entriesEmpty = document.getElementById('entriesEmpty');

  function loadEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }

  function saveEntries(entries) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }

  function parseTime(text) {
    const t = text.trim();
    if (/^\d+(\.\d+)?$/.test(t)) return parseFloat(t); // plain seconds
    const m = t.match(/^(\d+):(\d+(?:\.\d+)?)$/);
    if (m) return parseInt(m[1]) * 60 + parseFloat(m[2]); // M:SS.MS
    return null;
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds - mins * 60;
    return `${mins}:${secs.toFixed(2)}`;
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

  document.getElementById('timeForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const seconds = parseTime(timeInput.value);
    if (seconds === null || seconds <= 0) {
      formError.textContent = 'Enter a positive time — plain seconds (e.g. 102.35) or M:SS.MS (e.g. 1:42.35).';
      return;
    }
    formError.textContent = '';
    const entries = loadEntries();
    entries.push({
      game: gameSelect.value,
      rally: rallySelect.value,
      stage: stageSelect.value,
      seconds: seconds,
      date: new Date().toISOString().slice(0, 10)
    });
    saveEntries(entries);
    render();
    timeInput.value = '';
  });

  function render() {
    const entries = loadEntries();
    entriesBody.innerHTML = '';
    if (entries.length === 0) {
      entriesEmpty.textContent = 'No times recorded yet.';
      entriesEmpty.style.display = 'block';
      return;
    }
    entriesEmpty.style.display = 'none';
    entries.forEach((e, i) => {
      const row = document.createElement('tr');
      [e.game, e.rally, e.stage, formatTime(e.seconds), e.date].forEach(c => {
        const td = document.createElement('td');
        td.textContent = c;
        row.appendChild(td);
      });
      const actions = document.createElement('td');
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => {
        const newSecs = parseTime(prompt('Enter new time (plain seconds or M:SS.MS):'));
        if (newSecs !== null && newSecs > 0) {
          e.seconds = newSecs;
          saveEntries(entries);
          render();
        }
      });
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => {
        if (confirm('Delete this entry?')) {
          entries.splice(i, 1);
          saveEntries(entries);
          render();
        }
      });
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);
      row.appendChild(actions);
      entriesBody.appendChild(row);
    });
  }

  populateGame();
  render();
})();