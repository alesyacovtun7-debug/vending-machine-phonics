// A single player keeps speech, feedback and effects mutually exclusive.
const sound = (() => {
  const player = new Audio();
  let queue = [], active = false;
  function pump() {
    active = false;
    const url = queue.shift();
    if (!url) return;
    active = true;
    player.src = 'assets/audio/' + url + '.mp3';
    player.volume = url.startsWith('effects/') ? .52 : 1;
    player.play().catch(err => { if (err.name !== 'AbortError' && active) pump(); });
  }
  player.onended = pump;
  player.onerror = () => { if(active) pump(); };
  function stop(){
    queue = []; player.pause(); active = false;
  }
  function add(url) {
    queue.push(url);
    if (!active) pump();
  }
  return {
    stop,
    effect(id) { if (prefs.sfx) add('effects/' + id); },
    word(word) { if (prefs.speech && prefs.mode !== 'silent' && RECORDED.has(word)) add('words/' + word); },
    praise(id) { if (prefs.speech && prefs.mode !== 'silent') add('feedback/bravo-' + id); }
  };
})();
