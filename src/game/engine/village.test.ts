import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialSaveData } from './storage';
import { SEASON_CASES, VILLAGE_LOCATIONS } from '../data/cases';
import { LEADS, localizedLead } from '../data/leads';
import { PLOTS } from '../../shared/settlement';
import { balance, build, correctProof, finishLead, makeSandbox, readVillage } from './village';

const yurt = { kind: 'yurt', turn: 0, upgraded: false } as const;
const studio = { ...yurt, kind: 'studio' } as const;

test('Legacy saves have a budget. Replacing, rotating, upgrading and selling conserve coins', () => {
  const save = createInitialSaveData('Әли', 'kk');
  delete save.village;
  assert.equal(balance(save), 150);
  assert.equal(build(save, -1, yurt, false), save);
  assert.equal(build(save, 0, studio, false), save);
  const built = build(save, 0, yurt, false);
  assert.equal(balance(built), 90);
  const rotated = build(built, 0, { ...yurt, turn: 1 }, false);
  assert.equal(balance(rotated), 90);
  assert.equal(readVillage(rotated).structures[0]?.turn, 1);
  const upgraded = build(rotated, 0, { ...yurt, upgraded: true }, false);
  assert.equal(balance(upgraded), 50);
  assert.equal(build(upgraded, 1, yurt, false), upgraded);
  const replaced = build(upgraded, 0, { ...yurt, kind: 'cottage' }, false);
  assert.equal(balance(replaced), 60);
  assert.equal(balance(build(replaced, 0, null, false)), 150);
  assert.deepEqual(readVillage(save).structures, {});
});

test('Short cases require the right pair of sources. A lead and a story pay only once', () => {
  const save = createInitialSaveData('Әли', 'ru');
  const lead = LEADS.find(l => l.after === 0)!;
  const locked = LEADS.find(l => l.after > 0)!;
  assert.equal(finishLead(save, locked, locked.answer, locked.evidence, false), save);
  assert.equal(finishLead(save, lead, null, lead.evidence, false), save);
  assert.equal(finishLead(save, lead, lead.answer, [0, 0], false), save);
  const solved = finishLead(save, lead, lead.answer, lead.evidence, false);
  assert.equal(balance(solved), 210);
  assert.equal(finishLead(solved, lead, lead.answer, lead.evidence, false), solved);
  const id = SEASON_CASES[0].id;
  assert.equal(balance({ ...solved, completedCases: [id, id] }), 360);
  for (const l of LEADS) {
    const kk = localizedLead(l.site, true)!;
    assert.notEqual(kk.title, l.title);
    assert.ok(kk.answers[l.answer]);
    assert.ok(correctProof(kk, l.answer, l.evidence));
  }
});

test('Sandbox unlocks all original POIs and clues, and filling every plot leaves the real save untouched', () => {
  const player = build(createInitialSaveData('Әли', 'kk'), 0, yurt, false);
  const original = JSON.stringify(player);
  let demo = makeSandbox(player);
  assert.equal(demo.restoredLocations.length, VILLAGE_LOCATIONS.length);
  for (const c of SEASON_CASES) {
    assert.deepEqual(demo.caseProgress[c.id].openedDocIds, c.documents.map(d => d.id));
  }
  for (const index of PLOTS.keys()) demo = build(demo, index, { ...studio, upgraded: true }, true);
  assert.equal(Object.keys(readVillage(demo).structures).length, PLOTS.length);
  assert.ok(Object.values(readVillage(demo).structures).every(b => b?.kind === 'studio'));
  assert.equal(JSON.stringify(player), original);
  assert.equal(balance(player), 90);
});
