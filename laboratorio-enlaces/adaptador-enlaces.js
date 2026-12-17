/* JMB · El laboratorio conserva el banco, la corrección y la puntuación. */
(() => {
  const el = id => document.getElementById(id);
  const api = window.LaboratorioEnlacesQuiz;
  const key = q => q.sessionId + ':' + q.id;
  const quiz = ModoAula.connectQuiz({
    feedback:el('feedback'), next:el('nextBtn'),
    metadata: {app:'Laboratorio de enlaces', activity:'Ponte a prueba'},
    mount:'#aulaMount', skip:el('aulaSkip'), status:el('aulaStatus'),
    lock(blocked, drawing) {
      el('answers').querySelectorAll('button').forEach(b => b.disabled = blocked);
      el('againBtn').disabled = drawing;
    },
    advance:api.skip,
    finish:api.finish
  });
  document.addEventListener('enlaces:quiz:question', ({detail:q}) => {
    quiz.question({id:key(q), text:q.question, topic:q.topicName});
  });
  document.addEventListener('enlaces:quiz:answer', ({detail:q}) => {
    quiz.answer(key(q), q.correct ? 'correct' : 'incorrect', q.selectedAnswer);
  });
  document.addEventListener('enlaces:quiz:end', quiz.close);
  window.aulaEnlaces = quiz.aula;
})();
