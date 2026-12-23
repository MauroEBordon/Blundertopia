// Nivel automático de Maia.
const assert=require('node:assert/strict');
global.window={};
require('../../app/local/nivel.js');
const {level}=window.journeyLevel;
const pgn='1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. d3 d6 5. O-O Nf6';
const game=(date,result,extra={})=>({date,result,bot:'Maia 3',pgn,...extra});
assert.equal(level([]),1360);
assert.equal(level([game(1,'Jaque mate · Ganaste')]),1380);
assert.equal(level([game(1,'Abandonaste')]),1340);
assert.equal(level([game(1,'Tablas')]),1360);
assert.equal(level([game(1,'Perdiste por tiempo',{pgn:'1. e4 e5'})]),1360,'una partida de dos jugadas no cuenta');
assert.equal(level([game(1,'Jaque mate · Perdiste',{bot:'Bot de práctica'})]),1360);
const losses=Array.from({length:200},(_,i)=>game(i,'Jaque mate · Perdiste',{level:600}));
assert.equal(level(losses),600,'no baja del mínimo');
const a=[game(1,'Jaque mate · Ganaste'),game(2,'Jaque mate · Perdiste',{level:1380}),game(3,'Jaque mate · Perdiste',{level:1360})];
assert.equal(level(a),level([...a].reverse()),'el orden lo da la fecha');
console.log('OK: nivel de Maia');
