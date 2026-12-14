const LEVELS = [
  {title: 'Little Words', hint: 'CAT · PET · MUG',
   words: 'cat pet pig dog mug map bed sit hot sun bag pen fin pot cup'.split(' ')},
  {title: 'Sound Team', hint: 'SH · CH · TH',
   words: 'ship chip thin shop chat thick fish chin bath dish chop moth shut much this'.split(' ')},
  {title: 'Magic E', hint: 'A_E · I_E · O_E · U_E',
   words: 'cake bike home cute rate kite pole cube name five rose mule lake time bone tune'.split(' ')},
  {title: 'Phonics Mix', hint: 'PH · OU · OW · EE · AI · OO',
   words: 'phone photo cloud mouse cow brown snow grow tree green rain train moon spoon book foot coin boy'.split(' ')}
];
// Only names with a local MP3. Keep this inventory independent of lesson edits.
const RECORDED = new Set(('cat pet pig dog mug map bed sit hot sun bag pen fin pot cup '+
  'ship chip thin shop chat thick fish chin bath dish chop moth shut much this '+
  'cake bike home cute rate kite pole cube name five rose mule lake time bone tune '+
  'phone photo cloud mouse cow brown snow grow tree green rain train moon spoon book foot coin boy').split(' '));
const PRAISE = ['Amazing!', 'Well done!', "You're a reading star!", 'Great reading!', 'You did it!'];
