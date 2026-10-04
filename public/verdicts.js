/** Reactions use only this verdict and previously published results. */
export function verdictReaction({spotlight, results=[], history=[], cardId, playerCount=2, pack='mild'} = {}) {
  if(!spotlight)return '';
  const r=spotlight;
  if(playerCount===2 && results.length===2 && results.every(item=>!item.correct)) {
    return 'Neither of you saw that coming.';
  }
  const previous=[];
  for(const card of history){
    if(card.cardId===cardId)break;
    previous.push(...(card.results||[]).filter(item=>item.playerId===r.playerId));
  }
  let streak=1;
  for(let i=previous.length-1;i>=0&&previous[i].correct===r.correct;i--)streak++;
  if(streak>=3)return r.correct?`${streak} right in a row. You're paying attention.`:`${streak} misses in a row. Time to rethink the read.`;
  if(r.stake===50)return r.correct?'Fifty points. Backed it up.':'Fifty points on that? Bold.';
  if(r.stake===10)return r.correct?'A hunch that paid off.':'Good thing you kept the stake small.';
  if(playerCount===2 && results.length===2){
    if(results.every(item=>item.correct))return "You both got this one. Don't get smug.";
    return 'At least one of you was paying attention.';
  }
  const index=previous.length%3;
  return r.correct
    ? ['You read that one right.','That guess holds up.','You know this side of them.'][index]
    : ["The confidence didn't help.",pack==='mild'?"That's a miss.":'Wrong as hell.','Not the answer you expected.'][index];
}
