// Schema-driven unit tests, no API calls or browser required.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const context = {
  URLSearchParams, location: { search: '' }, document: { currentScript: null },
  navigator: { languages: ['en'] }, matchMedia: () => ({ matches: false }),
};
context.window = context;
vm.createContext(context);
const load = async path => vm.runInContext(await readFile(new URL('../../' + path, import.meta.url), 'utf8'), context, { filename: path });
await load('shared/runtime.js');
await load('templates/registry.js');
await load('editor/coach.js');
const { JTS, JTS_TEMPLATES, SOMEditorCoach: coach } = context;
const languages = JTS.LANGS.map(l => l.id);
assert.equal(JTS_TEMPLATES.length, 30);
const json = x => JSON.parse(JSON.stringify(x));
const at = 1800000000000;
const field = (template, key) => JTS.schemas[template].fields.find(f => f.key === key);
let checked = 0;
let supported = 0;
for (const id of JTS_TEMPLATES) {
  await load('templates/' + id + '/schema.js');
  const schema = JTS.schemas[id];
  if (schema.fields.some(f => coach.suggestions(id, f, 'en').length)) supported++;
  for (const lang of languages) {
    const defaults = JTS.defaults(schema, lang, 'they');
    const draft = { template: id, fields: json(defaults), lang, music: { mode: 'none' } };
    const snapshot = JSON.stringify(draft);
    const result = coach.review(schema, draft, defaults, at, JTS.ytId);
    assert.equal(JSON.stringify(draft), snapshot, 'review must never write project data');
    assert.ok(result.warnings.length > 0, id + ': template examples should be reviewed');
    assert.equal(result.mediaCount, 0);
    assert.equal(result.mode, 'none');
    for (const f of schema.fields) {
      const suggestions = coach.suggestions(id, f, lang);
      if (coach.isMessage(f)) {
        assert.equal(suggestions.length, 2, id + ':' + f.key + ':' + lang);
        assert.notEqual(suggestions[0].text, suggestions[1].text);
        assert.ok(suggestions.every(item => item.text.trim() && (!f.max || item.text.length <= f.max)));
        checked += suggestions.length;
      } else assert.equal(suggestions.length, 0, 'unsupported field: ' + id + ':' + f.key);
    }
  }
}
assert.equal(supported, 28); // chat and story contain conversational/factual list entries, not top-level personal messages.
for (const lang of languages) {
  for (const key of ['helper','short','heartfelt','apply','undo','replace','review','reminders','clear','sample','sampleItems','empty','past','musicFile','musicYt','media','scheduled','anytime','preview','edit','manual','music','soundNone','soundBox','soundFile','soundYt']) {
    assert.notEqual(coach.copy(lang, key, { n: 2, date: '1 Jan' }), key);
  }
  assert.ok(coach.copy(lang, 'reminders', { n: 2 }).includes('2'));
}
assert.match(coach.suggestions('birthday', field('birthday','message'), 'ms')[0].text, /Selamat hari lahir/);
assert.match(coach.suggestions('apology', field('apology','sorryText'), 'en')[1].text, /without rushing you/);
assert.match(coach.suggestions('groupcard', field('groupcard','message'), 'en')[1].text, /we|us/i);
assert.equal(coach.suggestions('wedding', field('wedding','address'), 'en').length, 0);
assert.equal(coach.suggestions('proposal', field('proposal','question'), 'en').length, 0);
assert.equal(coach.suggestions('birthday', { ...field('birthday','message'), max: 2 }, 'en').length, 0);

const schema = JTS.schemas.wedding;
const defaults = JTS.defaults(schema, 'en', 'they');
const draft = { fields: json(defaults), music: { mode: 'youtube', yt: 'bad' }, openAt: at - 1000 };
draft.fields.boy = 'Daniel';
draft.fields.girl = 'Chloe';
draft.fields.venue = '';
draft.fields.photos = [{ photo: 'data:image/png;base64,AAAA', caption: 'Our engagement' }, { photo: '', caption: '' }];
let result = coach.review(schema, draft, defaults, at, JTS.ytId);
assert.equal(result.mediaCount, 1);
assert.equal(result.hasMedia, true);
assert.ok(!result.warnings.some(x => x.key === 'boy' || x.key === 'girl'));
assert.ok(result.warnings.some(x => x.kind === 'empty' && x.key === 'venue'));
assert.ok(result.warnings.some(x => x.kind === 'sample' && x.key === 'date'));
assert.ok(result.warnings.some(x => x.kind === 'past'));
assert.ok(result.warnings.some(x => x.kind === 'musicYt'));
draft.openAt = at + 1000;
draft.music = { mode: 'youtube', yt: 'https://youtu.be/abcdefghijk' };
draft.fields.venue = 'Our venue';
result = coach.review(schema, draft, defaults, at, JTS.ytId);
assert.ok(!result.warnings.some(x => ['past','musicYt','empty'].includes(x.kind)));
draft.music = { mode: 'file', src: '' };
assert.ok(coach.review(schema, draft, defaults, at, JTS.ytId).warnings.some(x => x.kind === 'musicFile'));
draft.music.src = 'data:audio/mp3;base64,AAAA';
assert.ok(!coach.review(schema, draft, defaults, at, JTS.ytId).warnings.some(x => x.kind === 'musicFile'));

// A sample message left in a list is detected, even if another item is replaced
// or a photo is added. Empty optional lists and fields are not errors.
const chat = JTS.schemas.chat, chatDefaults = JTS.defaults(chat,'en','they');
const chatDraft = { fields: json(chatDefaults), music: { mode: 'none' } };
chatDraft.fields.messages[0].text = 'My own message';
assert.ok(coach.review(chat, chatDraft, chatDefaults, at, JTS.ytId).warnings.some(x => x.key === 'messages' && x.kind === 'sampleItems'));
chatDraft.fields.messages = chatDraft.fields.messages.map((x,i) => ({ ...x, text: 'Personal message ' + i }));
assert.ok(!coach.review(chat, chatDraft, chatDefaults, at, JTS.ytId).warnings.some(x => x.key === 'messages'));
const empty = { fields: json(defaults), music: { mode: 'none' }, openAt: null };
empty.fields.story = '';
empty.fields.rsvpBy = '';
assert.ok(!coach.review(schema, empty, defaults, at, JTS.ytId).warnings.some(x => x.kind === 'empty' && ['story','rsvpBy'].includes(x.key)));
console.log('PASS: 30 schemas × 11 languages reviewed, ' + checked + ' localized field suggestions across ' + supported + ' templates; safe eligibility, sample detection, optional media, timing and music checks.');
