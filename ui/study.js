/* A tour, a visual comparison and two questions in each chapter. */
(function (root) {
  'use strict';
  const { tx, esc, charImg, icon, heading, bottleFor } = root.KB_UI;
  const { lessons, characters } = root.KB_DATA.catalog;
  const S = root.KB_STORE;
  const lessonState = { i: -1, step: 0, figure: 0, picked: -1 };
  const dialogue = root.AI_HEART_CREATE_DIALOGUE({ context: () => 'lesson-' + lessonState.i });
  const text = k => tx('lesson.' + lessonState.i + '.' + k);
  const tr = k => tx('study.' + k);
  const chapter = i => tx('learn.chapter', String(i + 1).padStart(2, '0'));
  const picture = i => '<img alt="" class="scene" src="assets/journey/lesson-' + i + '.webp">';
  const steps = ['visit', 'diagram', 'check', 'apply'];
  const name = id => tx('char.' + id + '.name');
  const portrait = (id, form) => '<span class="portrait" data-face="' + id + '">' + charImg(id, form) + '</span>';

  function learn() {
    const done = S.get().lessons, next = lessons.findIndex((_, i) => !done.includes(i));
    const start = next < 0 ? 0 : next;
    const cards = lessons.map((l, i) =>
      '<a class="card chapter" href="#/lesson/' + i + '">' + picture(i) + '<div><span class="num">' + chapter(i) +
      '</span><h3>' + tx('lesson.' + i + '.title') + '</h3><small>' + tx('lesson.' + i + '.sub') + '</small></div>' +
      (done.includes(i) ? '<span class="finished">' + icon('check') + tx('learn.done') + '</span>' : icon('next')) + '</a>').join('');
    const notes = done.length ? heading(tr('notes'), '') + '<div class="study-notes">' +
      lessons.map((l,i) => done.includes(i) ? '<a class="panel" href="#/lesson/' + i + '"><b>' + chapter(i) + '</b> ' + tx('lesson.' + i + '.recap') + '</a>' : '').join('') + '</div>' : '';
    return heading(tx('learn.title'), tx('learn.sub')) +
      '<section class="tour-intro"><div><b>' + tx('home.learn.progress', done.length, lessons.length) +
      '</b><p>' + tx('learn.help') + '</p><a class="btn primary" href="#/lesson/' + start + '">' +
      tr(next < 0 ? 'again' : done.length ? 'resume' : 'start') + icon('arrow') + '</a></div>' + charImg('elena', 'note') + '</section>' +
      '<div class="chapters">' + cards + '</div>' + notes + heading(tx('home.guides'), 'KURABITO') +
      '<div class="cast">' + Object.keys(characters).map(c => '<article class="panel">' +
      portrait(c, { genzo:'teach', elena:'note', naoto:'rice', tsumugi:'tray' }[c]) + '<div><small>' +
      tx('char.' + c + '.role') + '</small><h3>' + name(c) + '</h3><p>' + tx('char.' + c + '.profile') + '</p></div></article>').join('') + '</div>';
  }

  // All drawings are schematic. Labels and the text below them carry the information without color.
  const svg = body => '<svg viewBox="0 0 320 144" aria-hidden="true" class="figure" fill="currentColor" text-anchor="middle">' + body + '</svg>';
  const label = (x, y, value, size = 13) => '<text x="' + x + '" y="' + y + '" font-size="' + size + '">' + value + '</text>';
  const repeat = (n, draw) => Array.from({ length: n }, (_,i) => draw(i)).join('');
  const rice = '<g transform="rotate(30)"><ellipse rx="16" ry="25" fill="#fff8dc" stroke="#b9995b" stroke-width="1.5"/><path d="M-10 9Q-16-8 0-20" stroke="#dbc998" fill="none" stroke-width="2"/></g>';
  const yeast = '<ellipse rx="18" ry="23" fill="#83c6b2" stroke="#30796f" stroke-width="2"/><circle r="9" cx="13" cy="-18" fill="#aadebf" stroke="#30796f" stroke-width="2"/><ellipse rx="9" ry="12" fill="#418681"/><circle r="3" cx="-5" cy="-4" fill="#c8f0cd"/>';
  const sugars = split => repeat(5, i => '<circle r="6.3" cx="' + ((i-2)*14) + '" cy="' + (i%2 ? (split ? -10 : -2) : (split ? 10 : 2)) + '" fill="#edb74e" stroke="#965016"/>');
  const group = (x,y,shape) => '<g transform="translate(' + x + ' ' + y + ')">' + shape + '</g>';
  const arrow = '<path d="M-10 0H9M3-6 9 0 3 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>';
  const bubbles = '<g stroke="#4382ab" fill="#a9daf2"><circle cx="-14" cy="11" r="11"/><circle cy="-16" r="8"/><circle cx="12" cy="7" r="6"/></g>';
  const acid = '<path d="M0-26Q-34 15 0 24Q34 15 0-26Z" fill="#84b6d9" stroke="#35719a" stroke-width="2"/>';
  const vat = '<path d="M-24-17H24L20 23H-20Z" fill="#487178" stroke="#284551" stroke-width="2"/><ellipse cy="-16" rx="25" ry="7" stroke="#555e62" stroke-width="3" fill="#fff2c8"/><path d="M-19-6Q0 2 19-6M-18 9Q0 17 18 9" fill="none" stroke="#dcb777" stroke-width="3"/>';
  function flow(items, active) {
    return svg(items.map(([shape, key], i) => {
      const x = 53 + 107*i;
      return (i === active ? '<rect x="' + (x-47) + '" y="10" width="94" height="121" rx="12" class="highlight"/>' : '') +
        group(x,57,shape) + label(x,111,tr(key),12);
    }).join(''));
  }

  function grain(n) {
    const inputs = [rice, sugars(false), sugars(true)];
    const outputs = [sugars(false), sugars(true), bubbles];
    const caption = ['rice','starch','sugar'];
    return svg(group(66,70,inputs[n]) + group(255,70,outputs[n]) +
      label(66,122,tr(caption[n])) + label(249,122,tr(['starch','sugar','gas'][n]),11) +
      (n ? label(160,34,tr(n===1?'koji':'yeast')) : '') + group(160,70,arrow));
  }
  function polish(n) {
    const percent = [70,60,50][n];
    return svg(group(56,67,'<ellipse rx="36" ry="51" fill="#c59b5b" stroke="#996d36"/>' +
      '<g transform="scale(' + Math.sqrt(percent/100) + ')"><ellipse rx="36" ry="51" fill="#fffbec"/><ellipse rx="16" ry="26" fill="#eee4c6"/></g>') +
      label(205,26,tr('startWeight') + ' 100 kg',15) +
      repeat(10, i => '<rect x="' + (107 + i * 20) + '" y="45" width="17" height="38" rx="4" fill="' + (i < percent/10 ? '#fffbec' : '#c59b5b') + '" stroke="#af8d58"/>') +
      label(205,106,tr('left') + ' ' + percent + ' kg',15) + label(205,130,tr('removed') + ' ' + (100-percent) + ' kg'));
  }
  function koji(n) {
    const threads = repeat(6, j => '<path transform="rotate(' + j * 60 + ')" d="M0-36L-4-19 1-8M-4-19L-16-22M-1-32L7-22" stroke="#377865" stroke-width="2" fill="none"/>');
    return svg(group(68,69,'<g transform="scale(2.25)">' + rice + '</g>' + (n ? threads : '')) +
      group(145,69,arrow) + group(236,43,sugars(n===2)) + label(236,81,tr(n===2?'sugar':'starch')) +
      group(236,100,repeat(6,i => '<rect x="' + ((i-3)*13) + '" y="' + (n===2 && i%2 ? 7 : 0) + '" width="11" height="9" fill="#c48678"/>')) +
      label(236,136,tr(n===2?'amino':'protein')));
  }
  function mash(n) {
    return svg('<path d="M7 12H313L301 132H19Z" fill="none" stroke="#658886" stroke-width="3"/>' +
      '<path d="M14 56Q71 48 160 56T306 56L299 129H21Z" fill="#deb56b33"/>' +
      group(55,75,sugars(false)) + group(160,75,sugars(true)) + group(262,75,bubbles) +
      label(53,117,tr('starch')) + label(160,117,tr('sugar')) + label(241,117,tr('gas'),10) +
      (n !== 1 ? group(108,72,arrow) + label(103,37,tr('lysis')) : '') +
      (n !== 0 ? group(212,72,arrow) + label(216,37,tr('ferment')) : ''));
  }
  function heating(n) {
    const hot = '<path d="M-12 17c14-14-12-17 0-34M0 17c14-14-12-17 0-34M12 17c14-14-12-17 0-34" stroke="#e67f55" fill="none" stroke-width="4"/>';
    return svg(label(57,24,tr('pre')) + label(263,24,tr('post')) + group(57,70,n===0?hot:acid) +
      group(108,70,arrow) + group(160,70,vat) + group(212,70,arrow) + group(263,70,n===2?acid:hot) +
      label(57,120,tr(n===0?'heat':'cold')) + label(160,120,tr('store')) + label(263,120,tr(n===2?'cold':'heat')));
  }
  function sample(n) {
    return '<div class="label-sample">' + bottleFor({name:'酒蔵紀行',bottle:['amber','green','brown'][n]}) +
      '<div><small>' + tr('sample') + '</small><h3>' + text('tab'+n) + '</h3><small>' + tr('ingredient') +
      '</small> ' + tr(n===2?'addedAlcohol':'sake') + '<br><small>' + tr('ratio') + '</small> ' + [75,55,65][n] + '%</div></div>';
  }
  function chart(n) {
    return svg(label(85,17,tr('meter')) + label(233,17,n===2?tr('report'):tr('point')) +
      '<path d="M15 30V108H302M15 72H302" stroke="currentColor" opacity=".28" fill="none"/>' +
      '<path d="M32 88L83 79 134 82' + (n===2?'M':'L185 36 ') + '236 76 287 69" stroke="#458e93" stroke-width="3" fill="none"/>' +
      [88,79,82,36,76,69].map((y,i) => '<circle cx="' + (32+i*51) + '" cy="' + y + '" r="5" fill="' + (i===3?'#e67748':'#458e93') + '"/>' +
        label(32+i*51,131,(i+1) + (n ? ' · ' + tr(i===3?'tankB':'tankA') : ''))).join(''));
  }
  const figures = [
    grain,
    polish, koji, n => flow([[vat,'moto'],[yeast,'yeast'],[acid,'acid']],n),
    mash, heating, sample, chart
  ];
  function explore() {
    const { i, figure } = lessonState;
    return '<h2>' + text('task') + '</h2><div class="compare" role="group" aria-label="' + tr('select') + '">' +
      [0,1,2].map(n => '<button class="btn" data-action="diagram" data-figure="' + n + '" aria-pressed="' + (n===figure) + '">' +
        (i===1 ? [70,60,50][n]+'%' : text('tab'+n)) + '</button>').join('') +
      '</div><div class="study-drawing">' + figures[i](figure) + '</div><p aria-live="polite">' + text('detail'+figure) + '</p>';
  }

  const go = (step, label, primary = false) => '<button class="btn' + (primary ? ' primary' : '') +
    '" data-action="lesson-step" data-step="' + step + '">' + label + (primary ? icon('next') : '') + '</button>';
  const controls = (step, next) => '<div class="story-controls">' +
    (step ? go(step-1, tx('lesson.prev')) : '') + next + '</div>';
  function visit(l,i) {
    return '<div class="visit-scene">' + picture(i) + charImg('elena',l.pupil,'student') +
      charImg(l.guide,l.form,'mentor') + '</div><div class="exchange"><div><b>' + name('elena') +
      '</b><p>' + text('ask') + '</p></div><div><b>' + name(l.guide) + '</b><p>' + text('reply') +
      '</p></div>' + controls(0,go(1,tr('diagram'),true)) + '</div>';
  }
  function showDiagram(l) {
    return '<div class="explorer">' + explore() + '</div><div class="brewer">' +
      portrait(l.guide,l.form) + '<div><b>' + tr('tip') + '</b><p>' + text('extra') + '</p></div></div>' +
      controls(1,go(2,tr('check'),true));
  }
  function answer(i,step,a) {
    if (lessonState.i !== i || lessonState.step !== step) return;
    lessonState.picked = a;
    if (step === 3 && a === lessons[i].applied && !S.get().lessons.includes(i)) {
      S.update(d => { d.lessons = [...d.lessons, i].sort((x, y) => x - y); }, 'lesson');
    }
  }
  function choose(id, turn) { return dialogue.choose(id, Number(turn)); }
  function quiz(l,i) {
    const { step, picked } = lessonState;
    const applied = step === 3, correct = picked === (applied ? l.applied : l.answer);
    const key = 'lesson.' + i + '.', question = key + (applied ? 'case' : 'q');
    const snap = dialogue.present(l.guide,question,[0,1,2].map(a =>
      [key + (applied ? 'c' : 'a') + a, () => answer(i,step,a)]));
    const options = snap.choices.map(c => '<button class="answer' +
      (picked===c.index ? correct ? ' correct' : ' wrong' : '') + '" data-action="choice" data-id="' +
      esc(c.id) + '" data-turn="' + snap.turn + '"' + (correct ? ' disabled' : '') + '>' +
      (picked===c.index && correct ? icon('check') : String.fromCharCode(65+c.index)) + '<span>' + tx(c.label) + '</span></button>').join('');
    const feedback = picked < 0 ? '' : '<div class="feedback" tabindex="-1" role="status"><b>' +
      (correct ? tx('lesson.correct') : tr('tip')) + '</b> ' + text(correct ? applied ? 'explain' : 'why' : applied ? 'clue' : 'hint') + '</div>';
    const final = i === lessons.length - 1;
    const recap = correct && applied ? '<div class="brewer">' + portrait('elena',final?'cheer':'note') +
      '<div><b>' + tr('insight') + '</b><p>' + text('recap') + '</p></div></div>' : '';
    const next = !correct ? '' : applied ? '<a class="btn primary" href="' + (final ? '#/learn' : '#/lesson/' + (i+1)) +
      '">' + tr(final?'finish':'next') + icon('next') + '</a>' : go(3,tr('apply'),true);
    return '<div class="prompt">' + portrait(l.guide, correct ? 'joy' : l.form) + '<div><b>' + name(l.guide) +
      ' · ' + tx('lesson.quiz') + ' ' + (step-1) + '/2</b><h2>' + tx(question) + '</h2></div></div>' +
      '<div class="answers">' + options + '</div>' + feedback + recap + controls(step,next);
  }

  function lesson(i) {
    const l = lessons[i];
    if (!l) return '<a class="btn" href="#/learn">' + tx('lesson.exit') + '</a>';
    if (lessonState.i !== i) Object.assign(lessonState, { i, step:0, picked:-1, figure:0 });
    const { step } = lessonState;
    if (step < 2) dialogue.clear();
    const url = i===6 || i===5 ? 'https://www.nta.go.jp/taxes/sake/hyoji/seishu/kokuji891122/03.htm' :
      'https://japansake.or.jp/sake/about-sake/sake-brewing-processes/';
    return '<div class="study-shell"><header class="study-top"><a class="kb-back" href="#/learn">' +
      icon('back') + tx('lesson.exit') + '</a><small>' + chapter(i) + ' / 08</small></header>' +
      '<h1>' + text('title') + '</h1><ol class="study-steps">' + steps.map((id,n) =>
      '<li' + (n === step ? ' aria-current="step"' : '') + '>' + tr(id) + '</li>').join('') +
      '</ol><section class="panel study-content phase-' + step + '" tabindex="-1">' +
      (step===0 ? visit(l,i) : step===1 ? showDiagram(l) : quiz(l,i)) +
      '</section><a class="study-source" href="' + url + '" target="_blank" rel="noopener">' +
      tx(i===6 || i===5 ? 'settings.source.nta' : 'lesson.source') + icon('link') + '</a></div>';
  }
  root.KB_STUDY = Object.freeze({ learn, lesson, lessonState, choose, explore });
})(window);
