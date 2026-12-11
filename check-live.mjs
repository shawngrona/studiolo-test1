// Read-only look at the running LUNA: sessions, strips and record state. Changes nothing.
import { Luna } from '@uaudio/luna-builder-sdk';
globalThis.Luna = Luna;
await import('./logic.js');
const logic = globalThis.AddOnLogic;

const luna = await Luna.connect();
await luna.sessions.ready();
const choices = await logic.loadSessionChoices(luna, 15);
console.log('open sessions:', luna.sessions.items.items.map((s) => `${s.uid} pkg=${s.sessionPackageUid.value}`));
console.log('recent:');
for (const c of choices) console.log(`  ${c.isOpen ? '*' : ' '} ${c.online ? ' ' : 'x'} ${c.name}  (${new Date(c.lastOpened).toISOString()})`);
const session = await luna.session();
console.log('session:', session.name.value, 'next track name:', logic.nextAudioTrackName(session));
const list = logic.channels(session);
await Promise.all(list.map((ch) => ch.loadStrip().catch(() => undefined)));
for (const ch of list) {
  console.log(`  ${logic.kindOf(ch).padEnd(10)} ${String(ch.name.value).padEnd(20)} gain=${ch.gain.display.value} pans=[${ch.main.pans.map((p) => `${p.id}:${p.display.value}`)}] mute=${ch.mute.on} solo=${ch.controls.get('solo')?.on} streams=${ch.meter.numStreams.value} rec=${logic.canRecord(ch)}`);
}
console.log('record state:', JSON.stringify(logic.recordState(session), null, 1));
await Promise.all(session.playlists.items.map((p) => p.clips.load()));
const span = logic.sessionSpan(session);
const shown = logic.timelineTrack(session, null);
console.log(`timeline: span ${span.start}..${span.end} ticks, focused ${logic.focusedId(session)}, showing ${shown ? shown.name.value : 'nothing (no audio track)'}`);
if (shown) for (const c of logic.timelineClips(session, shown)) console.log(`  ${c.clip.name.value}  ${c.start}..${c.stop}`);
luna.close?.();
process.exit(0);
