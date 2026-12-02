const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const vm = require('node:vm');

// Verify the engine actually shipped inside the standalone game.
const html = readFileSync(resolve(__dirname, '../../public/jogos/hora-do-lanche/index.html'), 'utf8');
const start = html.indexOf('(function (root) {');
const ending = "})(typeof globalThis !== 'undefined' ? globalThis : this);";
const end = html.indexOf(ending, start);
assert.ok(start >= 0 && end > start, 'The published game must include its engine');
const context = { module: { exports: {} } };
vm.runInNewContext(html.slice(start, end + ending.length), context);
const { Game } = context.module.exports;
function serve(game) {
  game.queue[0].order.forEach(item => game.add(item));
  assert.equal(game.deliver(), true);
}

test('points reduce patience for every waiting child, including those off screen', () => {
  const game = new Game(() => .2);
  game.start(); game.enqueue(); game.enqueue();
  assert.equal(game.patienceLimit, 36);
  serve(game); serve(game);
  assert.equal(game.score, 300);
  assert.ok(game.queue.every(child => child.maxPatience === 30));
  serve(game); serve(game);
  assert.equal(game.score, 600);
  assert.ok(game.queue.every(child => child.maxPatience === 24));
});

test('raising difficulty preserves waiting progress and does not reset timers', () => {
  const game = new Game(() => .2);
  game.start(); game.tick(9);
  const next = game.queue[1];
  const remaining = next.patience / next.maxPatience;
  serve(game);
  assert.equal(game.queue[0], next);
  assert.ok(next.patience < 27);
  assert.ok(Math.abs(next.patience / next.maxPatience - remaining) < 1e-12);
});

test('difficulty stops at a playable floor and a new game restores initial patience', () => {
  const game = new Game(() => .2);
  game.start();
  for (let i = 0; i < 40; i++) serve(game);
  assert.equal(game.patienceLimit, 14);
  assert.ok(game.queue.every(child => child.patience === 14));
  game.start();
  assert.equal(game.score, 0);
  assert.ok(game.queue.every(child => child.patience === 36 && child.maxPatience === 36));
});
