import test from 'node:test';
import assert from 'node:assert/strict';
import { verdictReaction } from '../public/verdicts.js';

const wrong={playerId:'a',correct:false,stake:25};
const right={...wrong,correct:true};

test('a reaction never claims a mutual miss before the second verdict is published',()=>{
  assert.doesNotMatch(verdictReaction({spotlight:wrong,results:[wrong]}),/Neither|both|one of you/);
  assert.match(verdictReaction({spotlight:wrong,results:[wrong,{...wrong,playerId:'b'}]}),/Neither/);
  assert.doesNotMatch(verdictReaction({spotlight:wrong,results:[wrong,{...wrong,playerId:'b'}],playerCount:3}),/Neither/);
});

test('confidence copy distinguishes high-stakes wins and misses from small hunches',()=>{
  assert.match(verdictReaction({spotlight:{...right,stake:50}}),/Backed it up/);
  assert.match(verdictReaction({spotlight:{...wrong,stake:50}}),/Bold/);
  assert.match(verdictReaction({spotlight:{...right,stake:10}}),/hunch/);
  assert.match(verdictReaction({spotlight:{...wrong,stake:10}}),/stake small/);
});

test('streaks use the predictor’s earlier published cards, excluding the current card and anything after it',()=>{
  const history=[
    {cardId:'one',results:[right,{...wrong,playerId:'b'}]},
    {cardId:'two',results:[right]},
    {cardId:'current',results:[right]},
    {cardId:'later',results:[right]},
  ];
  assert.match(verdictReaction({spotlight:right,history,cardId:'current'}),/^3 right/);
  assert.match(verdictReaction({spotlight:wrong,history:history.map(card=>({...card,results:[wrong]})),cardId:'current'}),/^3 misses/);
  assert.doesNotMatch(verdictReaction({spotlight:wrong,history,cardId:'current'}),/in a row/);
});

test('the same published beat has stable copy and Mild reactions avoid adult language',()=>{
  const context={spotlight:wrong,history:[{cardId:'one',results:[right]}],cardId:'two'};
  assert.equal(verdictReaction(context),verdictReaction(context));
  assert.doesNotMatch(verdictReaction({...context,pack:'mild'}),/hell/);
  assert.match(verdictReaction({...context,pack:'after-hours'}),/hell/);
});
