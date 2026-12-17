/* JMB · Solo los retos de Jugar participan en la sesión de aula. */
const atomQuiz = (() => {
  const quiz = ModoAula.connectQuiz({
    feedback:$('gameFeedback'), next:$('nextGame'),
    metadata: {app:'Laboratorio atómico', activity:'Jugar'},
    mount:'#aulaMount', skip:$('aulaSkip'), status:$('aulaStatus'),
    lock(blocked, drawing) {
      $('gameBody').querySelectorAll('button,input').forEach(el => el.disabled = blocked);
      $('checkGame').disabled = blocked;
      $('quitGame').disabled = drawing;
      $('openReference').disabled = drawing;
    },
    clearDraft() {
      game.choice = null;
      $('gameBody').querySelectorAll('.chosen').forEach(b => b.classList.remove('chosen'));
      const building = game.items[game.index].mode === 'build';
      $('gameBody').querySelectorAll('input').forEach(input => input.value = building ? 0 : '');
      if (building) $('answerP').oninput();
      $('gameFeedback').textContent = '';
    },
    advance() {
      game.answered = true;
      $('checkGame').hidden = true;
      $('nextGame').click();
    },
    finish() {
      if (game && !game.done) quit();
    }
  });
  const ids = new WeakMap();
  function question(item, prompt) {
    const id = game.started + ":" + game.index + ":" + item.mode;
    ids.set(item, id);
    const topic = modes.find(([mode]) => mode === item.mode)[2];
    const context = item.mode === 'position'
      ? configLevels(electronConfig(item.z)).filter(Boolean).join(' · ')
      : `p=${item.z}, n=${item.N}, e=${item.E}`;
    quiz.question({id, text:`${prompt} (${context})`, topic});
  }
  function answer(item, correct, fields) {
    const response = fields.map(k => `${k === 'O' ? 'N' : k}=${num(k)}`);
    if (game.choice) response.push(game.choice);
    return quiz.answer(ids.get(item), correct ? 'correct' : 'incorrect', response.join(', '));
  }
  return {...quiz, question, answer};
})();
