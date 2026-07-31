let PG = null;
let MG = null;

function switchTab(name){
  const tab = document.querySelector(`.tab[data-tab="${name}"]`);
  if(tab.classList.contains('locked')) return;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  tab.classList.add('active');
  document.getElementById(`panel-${name}`).classList.add('active');
}

function unlockTab(name){
  const tab = document.querySelector(`.tab[data-tab="${name}"]`);
  tab.classList.remove('locked');
}

function readScores(ids){
  const values = [];
  for(const id of ids){
    const el = document.getElementById(id);
    const raw = el.value.trim();
    const num = parseFloat(raw);
    if(raw === '' || isNaN(num) || num < 0 || num > 100){
      return null;
    }
    values.push(num);
  }
  return values;
}

function average(arr){
  return arr.reduce((sum, v) => sum + v, 0) / arr.length;
}

function computeCS(prefix){
  const quizzes = readScores([`${prefix}-q1`, `${prefix}-q2`, `${prefix}-q3`]);
  const assignments = readScores([`${prefix}-a1`, `${prefix}-a2`]);
  const labs = readScores([`${prefix}-l1`, `${prefix}-l2`, `${prefix}-l3`]);
  const pe = readScores([`${prefix}-pe`]);

  if(!quizzes || !assignments || !labs || !pe) return null;

  const quizAvg = average(quizzes);
  const assignAvg = average(assignments);
  const labAvg = average(labs);
  const cs = (0.6 * quizAvg) + (0.2 * assignAvg) + (0.2 * labAvg);

  return { cs, quizAvg, assignAvg, labAvg, pe: pe[0] };
}

function showError(prefix, show){
  document.getElementById(`${prefix}-error`).classList.toggle('show', show);
}

function computePrelim(){
  const data = computeCS('p');
  if(!data){ showError('p', true); return; }
  showError('p', false);

  const pg = (0.5 * data.cs) + (0.5 * data.pe);
  PG = pg;

  document.getElementById('p-result').textContent = pg.toFixed(2);
  document.getElementById('p-breakdown').innerHTML =
    `Class Standing (CS): ${data.cs.toFixed(2)}<br>` +
    `&nbsp;&nbsp;Quizzes avg: ${data.quizAvg.toFixed(2)} &middot; Assignments avg: ${data.assignAvg.toFixed(2)} &middot; Lab avg: ${data.labAvg.toFixed(2)}<br>` +
    `Prelim Exam (PE): ${data.pe.toFixed(2)}<br>` +
    `PG = 0.5(${data.cs.toFixed(2)}) + 0.5(${data.pe.toFixed(2)}) = <b>${pg.toFixed(2)}</b>`;
  document.getElementById('p-breakdown').classList.add('show');

  unlockTab('midterm');
}

function computeMidterm(){
  if(PG === null){ alert('Please compute the Prelim Grade first.'); switchTab('prelim'); return; }
  const data = computeCS('m');
  if(!data){ showError('m', true); return; }
  showError('m', false);

  const tmg = (0.5 * data.cs) + (0.5 * data.pe);
  const mg = ((1/3) * PG) + ((2/3) * tmg);
  MG = mg;

  document.getElementById('m-result').textContent = mg.toFixed(2);
  document.getElementById('m-breakdown').innerHTML =
    `Class Standing (CS): ${data.cs.toFixed(2)}<br>` +
    `&nbsp;&nbsp;Quizzes avg: ${data.quizAvg.toFixed(2)} &middot; Assignments avg: ${data.assignAvg.toFixed(2)} &middot; Lab avg: ${data.labAvg.toFixed(2)}<br>` +
    `Tentative Midterm Grade (TMG) = 0.5(${data.cs.toFixed(2)}) + 0.5(${data.pe.toFixed(2)}) = ${tmg.toFixed(2)}<br>` +
    `MG = (1/3)(${PG.toFixed(2)}) + (2/3)(${tmg.toFixed(2)}) = <b>${mg.toFixed(2)}</b>`;
  document.getElementById('m-breakdown').classList.add('show');

  unlockTab('final');
}

function computeFinal(){
  if(MG === null){ alert('Please compute the Midterm Grade first.'); switchTab('midterm'); return; }
  const data = computeCS('f');
  if(!data){ showError('f', true); return; }
  showError('f', false);

  const tfg = (0.5 * data.cs) + (0.5 * data.pe);
  const fg = ((1/3) * MG) + ((2/3) * tfg);

  document.getElementById('f-result').textContent = fg.toFixed(2);
  document.getElementById('f-breakdown').innerHTML =
    `Class Standing (CS): ${data.cs.toFixed(2)}<br>` +
    `&nbsp;&nbsp;Quizzes avg: ${data.quizAvg.toFixed(2)} &middot; Assignments avg: ${data.assignAvg.toFixed(2)} &middot; Lab avg: ${data.labAvg.toFixed(2)}<br>` +
    `Tentative Final Grade (TFG) = 0.5(${data.cs.toFixed(2)}) + 0.5(${data.pe.toFixed(2)}) = ${tfg.toFixed(2)}<br>` +
    `FG = (1/3)(${MG.toFixed(2)}) + (2/3)(${tfg.toFixed(2)}) = <b>${fg.toFixed(2)}</b>`;
  document.getElementById('f-breakdown').classList.add('show');
}

function resetPanel(prefix){
  const p = prefix[0];
  const ids = [`${p}-q1`,`${p}-q2`,`${p}-q3`,`${p}-a1`,`${p}-a2`,`${p}-l1`,`${p}-l2`,`${p}-l3`,`${p}-pe`];
  ids.forEach(id => document.getElementById(id).value = 0);
  document.getElementById(`${p}-result`).textContent = '--.--';
  document.getElementById(`${p}-breakdown`).classList.remove('show');
  showError(p, false);
}