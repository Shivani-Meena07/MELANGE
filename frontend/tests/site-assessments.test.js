import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveRegistration, siteAssessments } from '../src/components/arrakis-scan/siteAssessments.js';

const site = { site_id: 'SP-742', region_id: 'CB' };

function open(registration, api) {
  const state = {};
  const session = siteAssessments(registration.site, api, patch => Object.assign(state, patch));
  return { ...session, state };
}

test('only exact matches from a loaded site list can request assessments', async () => {
  const calls = [];
  const api = {
    history: async id => { calls.push(id); return { assessments: [] }; },
    create: async row => calls.push(row),
  };
  for (const [sites, id, expected] of [
    [undefined, 'SP-742', /Checking/],
    [null, 'SP-742', /unavailable/],
    [[{}], 'SP-742', /unavailable/],
    [[site], 'SP-750', /Simulation-only/],
    [[site], 'SP-756', /Simulation-only/],
    [[site], 'sp-742', /Simulation-only/],
    [[site], 'SP-74', /Simulation-only/],
  ]) {
    const registration = resolveRegistration(sites, id);
    assert.match(registration.message, expected);
    const view = open(registration, api);
    await view.load();
    await view.create();
  }
  assert.deepEqual(calls, []);
  const newlyRegistered = { ...site, site_id: 'SP-750' };
  const view = open(resolveRegistration([site, newlyRegistered], 'SP-750'), api);
  await view.load();
  await view.create();
  assert.deepEqual(calls, ['SP-750', newlyRegistered, 'SP-750']);
});

test('registered sites retain history and refresh once after creation', async () => {
  const calls = [];
  const view = open({ site }, {
    history: async id => { calls.push(id); return { site_id: id, assessments: [...calls] }; },
    create: async row => calls.push(row),
  });
  await view.load();
  assert.deepEqual(view.state.assessments, ['SP-742']);
  await Promise.all([view.create(), view.create()]);
  assert.deepEqual(view.state.assessments, ['SP-742', site, 'SP-742']);
  assert.equal(view.state.creating, false);
});

test('missing region blocks only creation, and history failures remain API errors', async () => {
  let posts = 0;
  const view = open(resolveRegistration([{ site_id: site.site_id }], site.site_id), {
    history: async () => { throw new Error('offline'); },
    create: async () => { posts++; },
  });
  await view.load();
  await view.create();
  assert.equal(posts, 0);
  assert.match(view.state.error, /Unable to load/);
});

test('switching during history, creation or refresh ignores late results and errors', async () => {
  for (const stage of ['history', 'create', 'refresh']) {
    for (const fails of [true, false]) {
      const pending = Promise.withResolvers();
      let gets = 0;
      const api = {
        history: async () => {
          gets++;
          return stage === 'history' || gets === 2 ? pending.promise : { assessments: [] };
        },
        create: async () => stage === 'create' ? pending.promise : undefined,
      };
      const old = open({ site }, api);
      if (stage !== 'history') await old.load();
      const request = stage === 'history' ? old.load() : old.create();
      await Promise.resolve();
      old.dispose();
      const before = { ...old.state };
      const current = open({ site }, { history: async () => ({ assessments: ['new'] }) });
      await current.load();
      if (fails) pending.reject(new Error('late failure'));
      else pending.resolve({ assessments: ['stale'] });
      await request;
      assert.deepEqual(old.state, before);
      assert.deepEqual(current.state.assessments, ['new']);
      assert.equal(current.state.error, '');
      assert.equal(gets, stage === 'refresh' ? 2 : 1);
    }
  }
});

test('a saved assessment with a failed refresh is not reported as a failed create', async () => {
  const view = open({ site }, {
    create: async () => {},
    history: async () => { throw new Error('offline'); },
  });
  await view.create();
  assert.match(view.state.error, /saved.*refresh/);
  assert.equal(view.state.createError, '');
});
