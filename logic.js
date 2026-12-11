// StudioLo: logic that does not touch the DOM, so tests can exercise it against Luna.MockEngine.
//
// Everything here takes SDK objects (the Luna client, a Luna.Session, a Luna.Track) and returns
// plain data or performs an engine action. main.js turns the data into DOM. Everything that
// talks to LUNA lives here.

/** Characters LUNA cannot put in a session file name. */
const BAD_NAME_CHARS = /[\\/:*?"<>|]/;

/** Package uids come back with and without dashes (open_session wants them without). */
const samePackage = (a, b) => typeof a === 'string' && typeof b === 'string' && a.replaceAll('-', '').toLowerCase() === b.replaceAll('-', '').toLowerCase();

/**
 * Every open session, loaded: a Session's package uid is undefined until ready() has run,
 * and nothing readies the sessions this client has not bound yet.
 */
async function openSessions(luna) {
  await luna.sessions.ready();
  const open = luna.sessions.items.items;
  await Promise.all(open.map((s) => s.ready()));
  return open;
}

/** Wait for a writable prop to hold a value in the model. */
const settleProp = (prop, value, what) => Luna.settle(() => prop.value === value, what);

const AddOnLogic = {
  // ---------------------------------------------------------------- sessions

  /**
   * Rows for the "Open existing" list, most recently opened first. `openSessions` is every
   * Luna.Session that is open now (normally one); a row whose package is among them is marked.
   */
  sessionChoices(rows, openSessions = []) {
    const openPkgs = openSessions.map((s) => s.sessionPackageUid.value).filter(Boolean);
    return [...rows]
      .sort((a, b) => (b.lastOpened ?? 0) - (a.lastOpened ?? 0))
      .map((r) => ({
        uid: r.uid,
        name: String(r.name ?? r.uid).replace(/\.luna$/i, ''),
        path: r.path ?? '',
        online: r.online !== false,
        lastOpened: r.lastOpened ?? 0,
        isOpen: openPkgs.some((p) => samePackage(p, r.uid)),
      }));
  },

  /** Case-insensitive match on name or path; an empty query keeps everything. */
  filterChoices(choices, query) {
    const q = String(query ?? '').trim().toLowerCase();
    if (!q) return choices;
    return choices.filter((c) => c.name.toLowerCase().includes(q) || c.path.toLowerCase().includes(q));
  },

  /** Recent packages from the workspace, as choices. */
  async loadSessionChoices(luna, limit = 50) {
    const [rows, open] = await Promise.all([luna.workspace.recent(limit), openSessions(luna)]);
    return AddOnLogic.sessionChoices(rows, open);
  },

  /**
   * Open a session package by uid. If it is already open, focus it instead of reopening.
   * LUNA keeps one session open at a time, so opening another closes the current one
   * (its state is kept on disk). Resolves to the Luna.Session.
   */
  async openSession(luna, packageUid) {
    const open = (await openSessions(luna)).find((s) => samePackage(s.sessionPackageUid.value, packageUid));
    if (open) {
      if (luna.sessions.focusedUid.value !== open.uid) {
        await luna.sessions.focusedUid.set(open.uid);
        await settleProp(luna.sessions.focusedUid, open.uid, 'focus session');
      }
      return open;
    }
    return luna.sessions.open(packageUid);
  },

  /** True when `session` is the session package `packageUid` (uids compare without dashes or case). */
  holdsPackage(session, packageUid) {
    return samePackage(session?.sessionPackageUid?.value, packageUid);
  },

  /** Why a new session name is refused, or null when it is fine. */
  sessionNameError(name) {
    const n = String(name ?? '').trim();
    if (!n) return 'Enter a session name.';
    if (BAD_NAME_CHARS.test(n)) return 'A session name cannot contain \\ / : * ? " < > |';
    return null;
  },

  /** Create and open a new session. Rejects with the validation message for a bad name. */
  async createSession(luna, name) {
    const error = AddOnLogic.sessionNameError(name);
    if (error) throw new Error(error);
    return luna.sessions.create({ name: String(name).trim() });
  },

  /**
   * Whether the session can be downloaded: only on the wasm engine, where it lives in the
   * browser. LUNA keeps its sessions on disk and saves them itself.
   */
  canDownloadSession(luna) {
    return luna.engine === 'wasm';
  },

  /**
   * Zip the session's `.luna` folder, in memory. Resolves with the ZIP;
   * its `save()` downloads it and must run inside a click.
   */
  zipSession(luna, session) {
    return luna.zipSession(session);
  },

  /** The status line for a download that failed. */
  downloadError(e) {
    if (e?.code === 'too_large') return 'session too large to download';
    if (e?.code === 'incomplete') return 'could not read every file of the session: not downloaded';
    if (e instanceof Luna.Unsupported) return 'this engine cannot download sessions';
    return `download failed: ${String(e?.message || e)}`;
  },

  // ---------------------------------------------------------------- tracks

  /** The lowest "Audio N" no track in the session is called. */
  nextAudioTrackName(session) {
    const taken = new Set(session.tracksInOrder.map((t) => String(t.name.value ?? '').trim().toLowerCase()));
    for (let n = 1; ; n++) if (!taken.has(`audio ${n}`)) return `Audio ${n}`;
  },

  /**
   * Add an audio track. `name` defaults to nextAudioTrackName, `stereo` to false. Resolves,
   * once the track is listed, to the new Luna.Track with its strip loaded.
   */
  async addAudioTrack(session, { name, stereo = false } = {}) {
    const trackName = String(name ?? '').trim() || AddOnLogic.nextAudioTrackName(session);
    const before = new Set(session.tracks.items.map((t) => t.id));
    await session.newTrack({ name: trackName, trackType: 'audio', stemFormat: stereo ? 'stereo' : 'mono' });
    const fresh = () => session.visibleTracks.filter((t) => !before.has(t.id));
    await Luna.settle(() => fresh().length > 0, 'new audio track', { refresh: () => session.tracks.reload() });
    const list = fresh();
    const track = list.find((t) => t.name.value === trackName) ?? list[0];
    await track.loadStrip();
    return track;
  },

  /**
   * New Track From Preset, kept to instruments, as Moon Walker's Add Track: the Instrument
   * category of LUNA's track preset browser, so its instrument track presets and every installed
   * instrument plugin's presets, filtered by tags and search (`selection`, a
   * Luna.TrackPresetSelection). The first `pick` makes an instrument track from the preset; after
   * that `target` is that track and each pick replaces its preset instead, as LUNA's track header
   * PRESETS > Assign does, until `done()`. `pick` resolves to the track it made or changed
   * (undefined for a preset that made none). Given a `target` track, every pick replaces its
   * preset from the start. Call `dispose()` when the browser closes.
   */
  trackPresetPicker(luna, session, { target: initial } = {}) {
    const selection = luna.presets.trackSelection({ category: 'Instrument' });
    let target = initial;
    return {
      selection,
      get target() {
        return target;
      },
      async pick(row) {
        if (target && session.tracks.byId(target.id)) {
          await target.loadPreset(row);
          return target;
        }
        await session.ready();
        const made = await session.newTrackFromPreset(row);
        target = made.find((t) => ['instrument', 'midi_matrix'].includes(t.trackType.value)) ?? made[0];
        return target;
      },
      done() {
        target = undefined;
      },
      dispose() {
        selection.dispose();
      },
    };
  },

  /**
   * The instrument browser's rows: each preset with its kind (an instrument preset with its
   * plugin's name, when the SDK found it), and whether it is the target track's preset.
   */
  presetChoices(rows, target) {
    const current = target?.presetUid?.value;
    return rows.map((row) => ({
      uid: row.uid,
      name: row.name,
      kind: row.isInstrumentPreset ? `Instrument preset${row.pluginName ? ` · ${row.pluginName}` : ''}` : 'Track preset',
      user: !row.factory,
      current: current === row.uid,
    }));
  },

  // ---------------------------------------------------------------- audio drops

  /** The audio files a drop imports, by extension; anything else is left out. */
  AUDIO_FILE: /\.(wav|wave|bwf|aif|aiff|aifc|flac|mp3|m4a|caf)$/i,

  /** The file name of a dropped path or File, without its folder. */
  fileName(pathOrName) {
    const s = String(pathOrName ?? '');
    return s.slice(Math.max(s.lastIndexOf('/'), s.lastIndexOf('\\')) + 1);
  },

  /** A clip or track name for a file: its name without the extension. */
  baseName(pathOrName) {
    const name = AddOnLogic.fileName(pathOrName);
    const dot = name.lastIndexOf('.');
    return (dot > 0 ? name.slice(0, dot) : name).trim() || 'Audio';
  },

  /** True for a file a drop imports. */
  isAudioFile(pathOrName) {
    return AddOnLogic.AUDIO_FILE.test(AddOnLogic.fileName(pathOrName));
  },

  /**
   * Where a source's clip goes: from `startTick` for the source's whole length, through the
   * tempo map. Loads the source if its length is not known yet.
   */
  async clipPlacement(session, source, startTick) {
    if (source.length.value === undefined) await source.load();
    const ns = source.length.value;
    if (!Number.isFinite(ns) || ns <= 0) throw new Error(`${source.name.value ?? 'The file'} has no audio LUNA can read.`);
    const timeline = session.musical.timeline;
    const start = Math.max(0, Math.round(startTick));
    const stop = Math.round(timeline.tickAtSeconds(timeline.seconds(start) + ns / 1e9));
    return { startTick: start, stopTick: Math.max(start + 1, stop), sourceStartNs: 0, sourceStopNs: ns };
  },

  /**
   * A dropped file on the mixer: a new audio track named after it, mono or stereo as the file
   * is, with the whole file as a clip from the session start, as one undo step. The track
   * then gets StudioLo's EQ and effect sends (setupChannel), as + Add track does; a step of
   * that which fails is reported, and the track stays. Resolves to the Luna.Track, its strip
   * loaded.
   */
  async addTrackWithAudio(luna, session, source, name) {
    const place = await AddOnLogic.clipPlacement(session, source, 0);
    const label = AddOnLogic.baseName(name);
    let track;
    await session.transaction(`Import ${label}`, async () => {
      [track] = await session.newTrack({ name: label, trackType: 'audio', stemFormat: source.channelCount > 1 ? 'stereo' : 'mono', makeNameUnique: true });
      if (!track) throw new Error('LUNA made no track for the audio.');
      await session.insertClip({ trackUid: track.id, sourceUid: source.id, name: label, ...place });
    });
    await track.loadStrip();
    await AddOnLogic.setupChannel(luna, session, track);
    return track;
  },

  /**
   * Dropped files on the timeline: each as a clip on `track` at `startTick`, the next one
   * after it, so several files line up end to end. One undo step per clip. Resolves to the
   * clips.
   */
  async placeAudio(session, track, sources, startTick) {
    const clips = [];
    let at = startTick;
    for (const { source, name } of sources) {
      const place = await AddOnLogic.clipPlacement(session, source, at);
      clips.push(await session.insertClip({ trackUid: track.id, sourceUid: source.id, name: AddOnLogic.baseName(name), ...place }));
      at = place.stopTick;
    }
    return clips;
  },

  // ---------------------------------------------------------------- undo and redo keys

  /**
   * Undo (Cmd+Z, Ctrl+Z off the Mac) and redo (Cmd+Shift+Z) for the page, run on the focused
   * session as LUNA's own shortcuts do. StudioLo claims them itself rather than leaving them to
   * LUNA: a LUNA whose Add On window does not pass unclaimed Command keys on (macOS WebKit drops
   * them) would otherwise do nothing. Keys typed into a text field keep the field's own undo.
   * Feed it keydown and keyup with handle() and handleKeyUp(). `options` go to Luna.Shortcuts
   * (onError, platform, session).
   */
  undoShortcuts(luna, options = {}) {
    return new Luna.Shortcuts(luna, { ...options, bindings: { togglePlayback: [], toggleRecord: [] } });
  },

  /**
   * LUNA's edit keys for the timeline: Select All (Cmd+A, everything on the track), Cut
   * (Cmd+X), Copy (Cmd+C), Paste (Cmd+V), Clear
   * (Backspace or Delete) and Duplicate (Cmd+D), Ctrl off the Mac. Each acts on the track the
   * timeline shows (`track()`) and the range selected on it: before each one, LUNA's selection
   * is pointed at that track (its playlist, focus `timeline`), keeping the range, so the edit
   * lands where the user sees it (`session.selectTimeline`). Paste goes to the range start,
   * where a click on the timeline puts it. StudioLo claims the keys itself: LUNA's own edit
   * keys act only while LUNA's timeline is showing. With no track shown the edit is refused
   * with a message for `onError`. Feed it keydown and keyup with handle() and handleKeyUp().
   */
  editShortcuts(luna, { track, ...options }) {
    return new Luna.Shortcuts(luna, {
      ...options,
      bindings: { undo: [], redo: [], togglePlayback: [], toggleRecord: [], ...Luna.EDIT_SHORTCUTS },
      prepare: async (_command, session) => {
        const shown = track();
        if (!shown) throw new Error('Show a track on the timeline to edit it');
        await session.selectTimeline({ tracks: [shown] });
      },
    });
  },

  // ---------------------------------------------------------------- mixer

  /** Strips in mixer order: visible tracks, then buses with the master last. Cue buses are left out. */
  channels(session) {
    const buses = session.buses.items.filter((b) => !AddOnLogic.isCueBus(b));
    return [...session.visibleTracks, ...buses.filter((b) => !b.isMaster), ...buses.filter((b) => b.isMaster)];
  },

  /** Cue buses (`cue_0`..`cue_N`) are LUNA's headphone mixes; StudioLo never shows them. */
  isCueBus(ch) {
    return ch instanceof Luna.Bus && String(ch.busType.value ?? '').startsWith('cue_');
  },

  /** Id of the focused channel in LUNA's main edit context, or null. */
  focusedId(session) {
    return session.context.lastSelectedTrack.value ?? null;
  },

  /**
   * Focus a track or bus the way clicking it in LUNA does: it becomes the focused channel and
   * the only selected one. No undo entry. Writes nothing when it already is; refuses cue buses.
   */
  async focusChannel(session, ch) {
    if (AddOnLogic.isCueBus(ch)) throw new Error('Cue buses cannot be focused.');
    const ctx = session.context;
    const selected = ctx.selectionTracks.value;
    if (ctx.lastSelectedTrack.value === ch.id && selected?.length === 1 && selected[0] === ch.id) return;
    await Promise.all([ctx.lastSelectedTrack.set(ch.id), ctx.select({ trackUids: [ch.id] })]);
    await settleProp(ctx.lastSelectedTrack, ch.id, 'focus channel');
  },

  /** Label for a strip: the track type, the bus type, or "master". */
  kindOf(ch) {
    if (ch instanceof Luna.Bus) return ch.isMaster ? 'master' : ch.busType.value ?? 'bus';
    return ch.trackType.value ?? 'audio';
  },

  /**
   * Hash marks for a gain fader whose cap travels `travelPx`, from the fader's LUNA taper (it
   * changes when a summing console goes on a bus input). Each mark has its dB, its 0..1
   * position (`normalized`, as LUNA places the fader) and its label: the dB without a sign, as
   * LUNA's mixer prints it, ∞ at the bottom, or '' where it would crowd the label below.
   * The short set is used when 0 and -6 dB would be 10 px apart or less (20 px for API), as in
   * LUNA. No taper (LUNA's 'none') gives no marks.
   */
  faderScale(gain, travelPx, labelPx = 9) {
    const taper = gain.taper.value === undefined ? Luna.Taper.named('+12') : gain.taper.value;
    if (!taper) return [];
    const gapPx = (taper.toNormalized(0) - taper.toNormalized(-6)) * travelPx;
    const compact = gapPx <= (taper.name === 'API' ? 20 : 10);
    let lastLabelPx = -Infinity;
    return taper
      .marks({ compact })
      .reverse() // bottom first, so the lower label wins when two would touch
      .map((db) => {
        const normalized = taper.toNormalized(db);
        const px = normalized * travelPx;
        const show = px - lastLabelPx >= labelPx;
        if (show) lastLabelPx = px;
        return { db, normalized, label: !show ? '' : db <= taper.minDb ? '∞' : String(Math.abs(db)) };
      })
      .reverse();
  },

  /** ARGB integer as the engine stores it to a CSS colour. */
  cssColor(argb) {
    return typeof argb === 'number' ? `#${(argb & 0xffffff).toString(16).padStart(6, '0')}` : '#888';
  },

  /** Audio and instrument tracks can be armed and input-monitored; buses and others cannot. */
  canRecord(ch) {
    return ch instanceof Luna.Track && (ch.trackType.value === 'audio' || ch.trackType.value === 'instrument');
  },

  /** Session and per-track record state, for the header and the strips. */
  recordState(session) {
    const t = session.transport;
    const tracks = session.visibleTracks.filter((tr) => AddOnLogic.canRecord(tr));
    return {
      recording: t.recordEnabled.value === true,
      punchedIn: t.punchedIn.value === true,
      countingIn: t.countingIn.value === true,
      armed: tracks.filter((tr) => tr.recordEnabled.value === true).map((tr) => tr.id),
      tracks: tracks.map((tr) => ({
        id: tr.id,
        name: tr.name.value ?? tr.id,
        armed: tr.recordEnabled.value === true,
        monitor: tr.inputMonitor.value === true,
        monitoring: tr.inputMonitoring.value === true,
      })),
    };
  },

  /** Arm or disarm a track for recording; resolves once the model shows it. */
  async setArmed(track, on) {
    if (!AddOnLogic.canRecord(track)) throw new Error('Only audio and instrument tracks can be armed.');
    const want = on === true;
    if (track.recordEnabled.value !== want) await track.recordEnabled.set(want);
    await settleProp(track.recordEnabled, want, 'record arm');
  },

  toggleArm(track) {
    return AddOnLogic.setArmed(track, track.recordEnabled.value !== true);
  },

  /**
   * Turn a track's input monitor switch on or off; resolves once the model shows it. LUNA
   * refuses "on" (uasrv.invalid_value) while the record-mute preference is on without an Apollo.
   */
  async setMonitor(track, on) {
    if (!AddOnLogic.canRecord(track)) throw new Error('Only audio and instrument tracks have input monitoring.');
    const want = on === true;
    if (track.inputMonitor.value !== want) await track.inputMonitor.set(want);
    await settleProp(track.inputMonitor, want, 'input monitor');
  },

  toggleMonitor(track) {
    return AddOnLogic.setMonitor(track, track.inputMonitor.value !== true);
  },

  /** Why a channel name is refused, or null when it is fine. */
  channelNameError(name) {
    return String(name ?? '').trim() ? null : 'Enter a channel name.';
  },

  /**
   * Rename a track or bus. The name is trimmed; an unchanged name writes nothing. Rejects with
   * the validation message for an empty name, and resolves once the model shows the new name.
   */
  async renameChannel(ch, name) {
    const error = AddOnLogic.channelNameError(name);
    if (error) throw new Error(error);
    const want = String(name).trim();
    if (ch.name.value !== want) await ch.name.set(want);
    await settleProp(ch.name, want, 'rename channel');
  },

  // ---------------------------------------------------------------- EQ (LUNA Channel)
  //
  // The EQ and the Reverb and Delay buses are LUNA Channel, driven through the LUNA Channel kit
  // (@uaudio/luna-channel, the `LunaChannel` global loaded after `Luna`). StudioLo keeps it in
  // LUNA's console slot only.

  /** The insert slot StudioLo puts LUNA Channel in, and the only one it looks in. */
  EQ_SLOT: 'console',

  /**
   * The strip's EQ knobs, top to bottom: the LUNA Channel EQ band each drives, and how a new
   * LUNA Channel sets that band up (LUNA Channel starts with only band 1 on).
   */
  EQ_BANDS: [
    { label: '12 kHz', band: 4, type: 'High Shelf', freq: 12000 },
    { label: '2.5 kHz', band: 3, type: 'Bell', freq: 2500 },
    { label: '400 Hz', band: 2, type: 'Bell', freq: 400 },
    { label: '60 Hz', band: 1, type: 'Low Shelf', freq: 60 },
  ],

  /**
   * The LUNA Channel in the channel's console slot, once `ch.effects` has loaded, or undefined.
   * One in another slot is not StudioLo's and is ignored.
   */
  eqStrip(ch) {
    return LunaChannel.find(ch, { slot: AddOnLogic.EQ_SLOT });
  },

  /** True when the channel's console slot holds LUNA Channel, so the EQ has something to drive. */
  hasEq(ch) {
    return AddOnLogic.eqStrip(ch) !== undefined;
  },

  /**
   * LUNA Channel in the channel's console slot, inserted with the EQ as its chain and the four
   * bands of EQ_BANDS set up and switched on, flat. Another console plugin there is replaced.
   * A LUNA Channel already in the console slot is used as it is: nothing is written. Resolves
   * to the LunaChannel.Strip; an unknown or unusable plugin rejects with the slot's
   * `plugin_error`.
   */
  async insertEq(luna, ch) {
    await ch.effects.load();
    const found = AddOnLogic.eqStrip(ch);
    if (found) return found.load();
    const strip = await LunaChannel.insert(luna, ch, { slot: AddOnLogic.EQ_SLOT, chain: ['eq'] });
    const eq = strip.eq();
    for (const b of AddOnLogic.EQ_BANDS) {
      const band = eq.band(b.band);
      await band.setType(b.type);
      await band.freq.real.set(b.freq);
      await band.on.real.set(true);
    }
    return strip;
  },

  /** The band gain controls for EQ_BANDS, in the same order; empty without LUNA Channel. */
  eqControls(ch) {
    const strip = AddOnLogic.eqStrip(ch);
    if (!strip) return [];
    const eq = strip.eq();
    return AddOnLogic.EQ_BANDS.map((b) => eq.band(b.band).gain);
  },

  /**
   * Load the channel's effect slots and, when LUNA Channel is there, its controls, so the EQ
   * knobs start from the plugin's values. `reload` re-reads the controls, for a plugin whose
   * parameters appear after the slot first reported it.
   */
  async loadEq(ch, { reload = false } = {}) {
    await ch.effects.load();
    await AddOnLogic.eqStrip(ch)?.load({ reload });
  },

  // ---------------------------------------------------------------- effect sends

  /**
   * The strip's effect send knobs, top to bottom: the LUNA Channel kit bus each feeds (an aux
   * bus with LUNA Channel in its console slot as that one effect, fully wet), and how the knob
   * looks. (Written out because AddOnLogic.EQ_SLOT is not defined yet here.)
   */
  FX_SENDS: [
    { key: 'reverb', label: 'REVERB', color: 'blue', spec: { ...LunaChannel.REVERB_BUS, slot: 'console' } },
    { key: 'delay', label: 'DELAY', color: 'green', spec: { ...LunaChannel.DELAY_BUS, slot: 'console' } },
  ],

  /** The session's aux bus for `fx` (by name, ignoring case and surrounding spaces), or undefined. */
  fxBus(session, fx) {
    return LunaChannel.findFxBus(session, fx.spec);
  },

  /** Only tracks have effect send knobs; buses (aux, master, cue) do not. */
  canSendFx(ch) {
    return ch instanceof Luna.Track;
  },

  /** The channel's send routed to the `fx` bus, or undefined; needs `ch.outputs` loaded. */
  fxSend(session, ch, fx) {
    const bus = AddOnLogic.fxBus(session, fx);
    return bus ? LunaChannel.findSend(ch, bus) : undefined;
  },

  /**
   * Load the channel's outputs and the controls of its sends routed to the effect buses, so
   * the send knobs start from LUNA's values.
   */
  async loadFx(session, ch) {
    await ch.outputs.load();
    const sends = AddOnLogic.FX_SENDS.map((fx) => AddOnLogic.fxSend(session, ch, fx)).filter(Boolean);
    await Promise.all(sends.map((s) => s.controls.load()));
  },

  /**
   * The `fx` bus, created when the session has none (see LunaChannel.ensureFxBus): a stereo
   * aux bus with LUNA Channel in its console slot, set to that one effect, fully wet. An
   * existing bus of that name is used as it is. Concurrent calls share one
   * creation, so two clicks make one bus. Resolves to the Luna.Bus.
   */
  async ensureFxBus(luna, session, fx) {
    return (await LunaChannel.ensureFxBus(luna, session, fx.spec)).bus;
  },

  /**
   * Make the channel's `fx` send knob live (see LunaChannel.connectSend): create the bus if
   * needed, keep a send already routed there or route `fx.spec.send` (else the first free
   * send), and switch it on. Resolves to the Luna.Output, with its controls loaded. When the
   * bus is made but LUNA Channel will not load on it, the send is still routed, then the
   * plugin error rejects.
   */
  async connectFx(luna, session, ch, fx) {
    if (!AddOnLogic.canSendFx(ch)) throw new Error(`Only tracks send to the ${fx.spec.name} bus here.`);
    return LunaChannel.connectSend(luna, session, ch, fx.spec);
  },

  /**
   * Set up a track's EQ and effect sends, as clicking each dimmed control would: LUNA Channel
   * in the console slot with the four-band EQ, then a send to the Reverb and to the Delay bus, creating either bus
   * the session lacks. Steps already in place write nothing. Every step is tried; if any
   * fails, rejects with the first error once the rest have run.
   */
  async setupChannel(luna, session, ch) {
    const steps = [() => AddOnLogic.insertEq(luna, ch), ...AddOnLogic.FX_SENDS.map((fx) => () => AddOnLogic.connectFx(luna, session, ch, fx))];
    const errors = [];
    for (const step of steps) await step().catch((err) => errors.push(err));
    if (errors.length) throw errors[0];
  },

  // ---------------------------------------------------------------- effect panels

  /**
   * The settings panel each effect bus gets, by LUNA Channel module: the knobs (parameter
   * name without the module prefix, and its label) and the switches, in panel order. Every
   * panel also has the module's Type buttons and an On switch (the slot's power).
   */
  FX_PANELS: {
    reverb: {
      title: 'Reverb',
      color: 'blue',
      switches: [],
      knobs: [['mix', 'Mix'], ['size', 'Size'], ['decay', 'Decay'], ['predelay', 'Pre-delay'], ['damping', 'Damping'], ['low_cut', 'Low Cut'], ['high_cut', 'High Cut'], ['width', 'Width'], ['effect_level', 'Level']],
    },
    delay: {
      title: 'Delay',
      color: 'green',
      switches: [['tempo_sync', 'Sync']],
      knobs: [['time', 'Time'], ['feedback', 'Feedback'], ['mix', 'Mix']],
    },
  },

  /**
   * The settings panel for an aux bus whose console-slot LUNA Channel holds a Reverb or Delay
   * module, or undefined (tracks, the master, other buses). The first such module wins. Needs
   * the bus's effects and LUNA Channel's controls loaded (renderStrips does).
   */
  fxPanel(ch) {
    if (AddOnLogic.canSendFx(ch) || ch.busType?.value !== 'aux') return undefined;
    const strip = AddOnLogic.eqStrip(ch);
    if (!strip) return undefined;
    const entry = strip.chain.find((e) => AddOnLogic.FX_PANELS[e.key] && e.copy === 1);
    if (!entry) return undefined;
    const spec = AddOnLogic.FX_PANELS[entry.key];
    const module = strip.module(entry.key);
    return {
      key: entry.key,
      title: spec.title,
      color: spec.color,
      module,
      type: { control: module.control('type'), options: LunaChannel.PARAMS[`${module.prefix}_type`].options },
      power: strip.control(`slot_${entry.slot}_power`),
      switches: spec.switches.map(([name, label]) => ({ label, control: module.control(name) })),
      knobs: spec.knobs.map(([name, label]) => ({ label, id: `${module.prefix}_${name}`, control: module.control(name) })),
    };
  },

  /** Set the panel's Type by its label (e.g. 'Plate'), as LUNA lists it. */
  setFxType(panel, label) {
    return panel.module.setOption('type', label);
  },

  /**
   * Set a panel knob from typed text ("3.5", "800 ms", "1k", "1/8T"): checked and completed by
   * LunaChannel.parseEntry against what the knob shows now (a bare number is in that unit;
   * out of range is clamped), then written as one undo step. Rejects, writing nothing, with
   * a message saying what the knob takes.
   */
  async enterFxValue(luna, knob, typed) {
    const result = LunaChannel.parseEntry(knob.id, typed, knob.control.display.value);
    if ('error' in result) throw new Error(result.error);
    await LunaChannel.setText(luna, knob.control, result.text);
  },

  /** Flip a switch control (On, Sync); one undo step. */
  async toggleSwitch(control) {
    const want = control.real.value !== true;
    await control.real.set(want);
    await settleProp(control.real, want, control.name.value ?? 'switch');
  },

  /** True for an audio track, the only kind that takes a device input here. */
  takesInput(ch) {
    return ch instanceof Luna.Track && ch.trackType.value === 'audio';
  },

  // ---------------------------------------------------------------- QWERTY MIDI

  /**
   * The track the computer keyboard plays (Luna.QwertyMidi), which is always on: the focused
   * track while it is an instrument (or MIDI matrix) track, else the one last played
   * (`lastId`) while it still is one, else the session's first, else undefined (none).
   */
  qwertyTrack(session, lastId) {
    if (!session) return undefined;
    const playable = (t) => t && ['instrument', 'midi_matrix'].includes(t.trackType.value);
    const focused = AddOnLogic.focusedId(session);
    for (const id of [focused, lastId]) {
      const t = id ? session.tracks.byId(id) : undefined;
      if (playable(t)) return t;
    }
    return session.visibleTracks.find(playable);
  },

  /** The keys QWERTY MIDI plays notes on: A..; white, W E T Y U O P black. */
  QWERTY_NOTE_KEYS: ['A', 'W', 'S', 'E', 'D', 'F', 'T', 'G', 'Y', 'H', 'U', 'J', 'K', 'O', 'L', 'P', ';'],

  /**
   * Z/X octave down/up and C/V velocity down/up by 8, as in the QWERTY MIDI Add On and Logic's
   * Musical Typing. QwertyMidi has these the other way round, so the page handles them first.
   */
  qwertyStep(key) {
    const k = key.length === 1 ? key.toUpperCase() : key;
    return { Z: { octave: -1 }, X: { octave: 1 }, C: { velocity: -8 }, V: { velocity: 8 } }[k];
  },

  /** Apply a qwertyStep to a Luna.QwertyMidi; its props clamp (octave 0-9, velocity 1-127). */
  async applyQwertyStep(qwerty, step) {
    if (step.octave) await qwerty.octave.set((qwerty.octave.value ?? 4) + step.octave);
    if (step.velocity) await qwerty.velocity.set((qwerty.velocity.value ?? 100) + step.velocity);
  },

  /**
   * One keydown for the computer keyboard: a Z/X/C/V step, else a note on `track`. With no
   * track, a note key is still claimed, so QWERTY MIDI keeps its keys from LUNA's shortcuts.
   * Leaves a key with Cmd, Ctrl or Alt, or typed into a field, alone. Returns true when it took
   * the key (having called preventDefault, so LUNA does not also run its shortcut).
   */
  qwertyKeyDown(qwerty, e, session, track) {
    if (e.metaKey || e.ctrlKey || e.altKey) return false;
    if (e.target?.closest?.('input, textarea, select, [contenteditable]')) return false;
    const step = AddOnLogic.qwertyStep(e.key);
    if (step) {
      e.preventDefault();
      void AddOnLogic.applyQwertyStep(qwerty, step);
      return true;
    }
    if (track && session) return qwerty.handleKeyDown(e, session.uid, track.id);
    if (!AddOnLogic.QWERTY_NOTE_KEYS.includes(e.key.length === 1 ? e.key.toUpperCase() : e.key)) return false;
    e.preventDefault();
    return true;
  },

  /** True for an instrument track: its strip shows its instrument where an audio track's input is. */
  choosesInstrument(ch) {
    return ch instanceof Luna.Track && ch.trackType.value === 'instrument';
  },

  /**
   * What an instrument track's Instrument button shows: its instrument slot's preset name, else
   * the plugin's name or id, else "None". Needs `track.effects` loaded.
   */
  instrumentName(track) {
    const slot = track.effects.byId('instrument');
    if (!slot || slot.isEmpty) return 'None';
    return slot.presetName.value || slot.pluginName.value || slot.pluginId.value || 'Instrument';
  },

  /**
   * The name of a track's input: LUNA's own description of it, else the name of the listed
   * input with its uid, else "No input".
   */
  inputName(track, inputs = []) {
    const desc = track.inputDesc.value;
    if (desc && typeof desc === 'object' && typeof desc.name === 'string' && desc.name) return desc.name;
    const uid = track.inputNodeUid.value;
    return (uid && inputs.find((i) => i.uid === uid)?.name) || 'No input';
  },

  /** The device inputs a track can take: those matching its mono or stereo format. */
  inputChoices(track, inputs) {
    const stem = track.stemFormat.value;
    return stem ? inputs.filter((i) => i.stemFormat === stem) : inputs.slice();
  },

  /** Route a track to a device input; an unchanged input writes nothing. Resolves once shown. */
  async setInput(track, uid) {
    if (!uid) throw new Error('Choose an input.');
    if (track.inputNodeUid.value !== uid) await track.inputNodeUid.set(uid);
    await settleProp(track.inputNodeUid, uid, 'set input');
  },

  /**
   * Delete a track (not a bus or the master) in one undo step; resolves once it has left the
   * session's track list.
   */
  async deleteTrack(session, track) {
    if (!(track instanceof Luna.Track)) throw new Error('Only tracks can be deleted here.');
    await session.deleteTracks([track.id]);
  },

  /**
   * LUNA's Return To Zero: the session's arrangement start, which is tick 0 until one is set.
   * Tick 0 need not be bar 1 (a session with bars before bar 1 reads 0|4 there). The SDK moves
   * the play start and both loop marks, and resolves once the playhead is there.
   */
  returnToZero(session) {
    return session.transport.returnToZero();
  },

  /** Turn LUNA's loop playback on or off; resolves once the model shows it. */
  async setLooping(session, on) {
    const looping = session.transport.looping;
    const want = on === true;
    if (looping.value !== want) await looping.set(want);
    await settleProp(looping, want, 'loop');
  },

  toggleLoop(session) {
    return AddOnLogic.setLooping(session, session.transport.looping.value !== true);
  },

  /** LUNA's system CLICK track (hidden from the mixer), or undefined before it exists. */
  clickTrack(session) {
    return session.tracksInOrder.find((t) => t.trackType.value === 'click');
  },

  /**
   * Whether the click is audible. LUNA's own transport treats the metronome as the CLICK
   * track's main-output mute: unmuted is on.
   */
  clickOn(track) {
    return track?.mute.real.value === false;
  },

  /** Turn the click on or off by toggling the CLICK track's mute; one touch-bracketed write. */
  async toggleClick(session) {
    const track = AddOnLogic.clickTrack(session);
    if (!track) throw new Error('this session has no click track');
    await track.loadStrip();
    await track.mute.toggle();
  },

  /**
   * The tempo in effect at the playhead, in BPM: from the tempo map once it is loaded (it holds
   * a write at once), else from LUNA's location, which carries it too.
   */
  tempoAtPlayhead(session) {
    const t = session.transport;
    const row = session.musical.tempoEventAt(t.tick ?? 0);
    const bpm = row?.tempo.value ?? t.location.value?.tempo;
    return typeof bpm === 'number' && Number.isFinite(bpm) ? bpm : NaN;
  },

  /** Text for the tempo readout: one decimal place, as `120.0`. */
  tempoText(bpm) {
    return Number.isFinite(bpm) ? bpm.toFixed(1) : '---.-';
  },

  /** The BPM a typed tempo asks for, or undefined when it is not a usable number (1-999). */
  parseTempo(text) {
    const bpm = Number(String(text).trim());
    return Number.isFinite(bpm) && bpm >= 1 && bpm <= 999 ? Math.round(bpm * 100) / 100 : undefined;
  },

  /**
   * Set the tempo in effect at the playhead, as LUNA's tempo field does (in a single-tempo
   * session, the session tempo). Rejects a BPM outside 1-999.
   */
  async setTempo(session, bpm) {
    const want = AddOnLogic.parseTempo(bpm);
    if (want === undefined) throw new Error('Tempo must be a number from 1 to 999 BPM.');
    await session.musical.ready();
    await session.musical.setTempoInEffectAt(want, session.transport.tick ?? 0);
  },

  /** Nudge the tempo at the playhead by `delta` BPM, kept to 1-999 and to 0.1 BPM steps. */
  nudgeTempo(session, delta) {
    const next = Math.round((AddOnLogic.tempoAtPlayhead(session) + delta) * 10) / 10;
    return AddOnLogic.setTempo(session, Math.min(999, Math.max(1, next)));
  },

  /** Text for the bar|beat counter. */
  barBeatText(transport) {
    const bb = transport.location.value?.bar_beat;
    return bb ? `${bb.bar}|${bb.beat}` : '-|-';
  },

  // ---------------------------------------------------------------- timeline

  /** A visible track of type audio; buses, instrument and other tracks are not. */
  isAudioTrack(ch) {
    return ch instanceof Luna.Track && ch.trackType.value === 'audio';
  },

  /** A visible track the timeline can show: an audio track (waveforms) or an instrument track (MIDI). */
  isTimelineTrack(ch) {
    return ch instanceof Luna.Track && (ch.trackType.value === 'audio' || ch.trackType.value === 'instrument');
  },

  /**
   * The track the timeline shows: the focused channel when it is an audio or instrument track,
   * else the track `lastId` names while it still is one here, else the first audio track, else
   * the first instrument track. Null when the session has neither.
   */
  timelineTrack(session, lastId) {
    const shown = session.visibleTracks.filter((t) => AddOnLogic.isTimelineTrack(t));
    const byId = (id) => (id ? shown.find((t) => t.id === id) : undefined);
    return byId(AddOnLogic.focusedId(session)) ?? byId(lastId) ?? shown.find((t) => AddOnLogic.isAudioTrack(t)) ?? shown[0] ?? null;
  },

  /**
   * The takes recording on a track right now (`session.recordTakes`), as `{ take, start, stop }`
   * session ticks: what the timeline draws over the track's clips until recording stops and the
   * finished clip takes its place.
   */
  timelineTakes(session, track) {
    return session.recordTakes
      .forTrack(track)
      .map((take) => ({ take, start: take.start.value, stop: take.stop.value }))
      .filter((t) => Number.isFinite(t.start) && Number.isFinite(t.stop) && t.stop > t.start);
  },

  /**
   * A MIDI take's notes as they are played, in session ticks, the shape `clipNotes` gives: a
   * held note runs to the take's current stop.
   */
  takeNotes(take) {
    const t0 = take.start.value;
    const t1 = take.stop.value;
    const notes = [];
    for (const n of take.notes.items) {
      const start = t0 + n.startTick;
      const stop = n.stopTick === undefined ? t1 : Math.min(t1, t0 + n.stopTick);
      if (stop > start) notes.push({ pitch: n.pitch, start, stop, velocity: n.velocity });
    }
    if (!notes.length) return { notes, low: 0, high: 0 };
    const pitches = notes.map((n) => n.pitch);
    return { notes, low: Math.min(...pitches), high: Math.max(...pitches) };
  },

  /** True for a MIDI clip: the timeline draws its notes, not a waveform. */
  isMidiClip(clip) {
    return clip.clipType.value === 'midi';
  },

  /**
   * A MIDI clip's notes for the timeline, in session ticks: `{ pitch, start, stop, velocity }`,
   * cut to the clip's span (a note left open runs to the clip's end), with the pitch range
   * `{ low, high }` the clip's notes cover, so every note fits its height. Needs
   * `clip.midi.ready()`.
   */
  clipNotes(clip) {
    const c0 = clip.start.value;
    const c1 = clip.stop.value;
    const notes = [];
    for (const n of clip.midi.notes.items) {
      const start = Math.max(c0, c0 + n.startTick);
      const stop = Math.min(c1, n.stopTick === undefined ? c1 : c0 + n.stopTick);
      if (stop > start) notes.push({ pitch: n.pitch, start, stop, velocity: n.velocity });
    }
    if (!notes.length) return { notes, low: 0, high: 0 };
    const pitches = notes.map((n) => n.pitch);
    return { notes, low: Math.min(...pitches), high: Math.max(...pitches) };
  },

  /**
   * Ticks covering the whole session: every clip on every playlist and the transport's end,
   * starting no later than tick 0 (clips can sit before it) and at least four bars of 4/4 long.
   */
  sessionSpan(session) {
    const clips = session.playlists.items.flatMap((p) => p.clips.items);
    const ticks = (key) => clips.map((c) => c[key].value).filter(Number.isFinite);
    const start = Math.min(0, ...ticks('start'));
    const end = Math.max(session.transport.maxTick.value ?? 0, ...ticks('stop'), start + 4 * Luna.WHOLE_NOTE);
    return { start, end };
  },

  /**
   * The part of the session span the timeline shows, as `{ start, end }` ticks: kept inside
   * `span` and no shorter than `minSpan` (or the span, if that is shorter). `null` shows the
   * whole span, and so does any view as wide as it, so a span that grows stays in view.
   */
  clampView(view, span, minSpan = Luna.WHOLE_NOTE / 4) {
    if (!view) return null;
    const full = span.end - span.start;
    const len = Math.min(full, Math.max(Math.min(minSpan, full), view.end - view.start));
    if (!(len < full)) return null;
    const start = Math.min(span.end - len, Math.max(span.start, view.start));
    return { start, end: start + len };
  },

  /** Where the timeline's view is saved: session storage context, record and fields. */
  VIEW_CONTEXT: 'com.uaudio.studiolo-test1',
  VIEW_RECORD: 'timeline',

  /**
   * The timeline view saved with the session, `{ start, end }` ticks, or `null` for the whole
   * span: nothing saved, a LUNA without session storage, or a value that is not a view. Kept as
   * two fields, `zoom` (the ticks across) and `scroll` (the tick at the left edge).
   */
  async loadTimelineView(session) {
    try {
      const store = session.storage.context(this.VIEW_CONTEXT);
      await store.load();
      const zoom = store.value(this.VIEW_RECORD, 'zoom').value;
      const scroll = store.value(this.VIEW_RECORD, 'scroll').value;
      return Number.isFinite(zoom) && zoom > 0 && Number.isFinite(scroll) ? { start: scroll, end: scroll + zoom } : null;
    } catch {
      return null;
    }
  },

  /**
   * Save the timeline view with the session (`null` for the whole span), not undoable: it is
   * view state, not an edit. Writes only the fields that changed.
   */
  async saveTimelineView(session, view) {
    const store = session.storage.context(this.VIEW_CONTEXT);
    await store.load();
    const want = { zoom: view ? view.end - view.start : null, scroll: view ? view.start : null };
    for (const [field, value] of Object.entries(want)) {
      const prop = store.value(this.VIEW_RECORD, field);
      if (prop.value === undefined) await store.add(this.VIEW_RECORD, field, value);
      else if (prop.value !== value) await store.set(this.VIEW_RECORD, field, value);
    }
  },

  /**
   * The start of the bar, or with `toBeats` the beat, that `tick` falls in, by the session's
   * time signatures: where a click on the timeline's ruler lands.
   */
  snapTick(timeline, tick, toBeats) {
    const { bar, beat } = timeline.barBeat(tick);
    return toBeats ? timeline.tickAt({ bar, beat }) : timeline.tickAtBar(bar);
  },

  /**
   * Zoom the view by `factor` (below 1 zooms in) about `anchor`, a tick that stays where it is
   * on screen.
   */
  zoomView(view, span, anchor, factor, minSpan = Luna.WHOLE_NOTE / 4) {
    const v = view ?? span;
    const len = v.end - v.start;
    const next = Math.min(span.end - span.start, Math.max(minSpan, len * factor));
    const start = anchor - ((anchor - v.start) / len) * next;
    return this.clampView({ start, end: start + next }, span, minSpan);
  },

  /** Scroll the view by `delta` ticks (later is positive), stopping at the span's ends. */
  scrollView(view, span, delta, minSpan = Luna.WHOLE_NOTE / 4) {
    if (!view) return null;
    return this.clampView({ start: view.start + delta, end: view.end + delta }, span, minSpan);
  },

  /**
   * Page a zoomed view on to follow the playhead: when `tick` passes its end, the view moves
   * on so the playhead starts it. `from` is the tick before; a playhead that was already outside
   * the view (the user scrolled away) does not drag it back.
   */
  followView(view, span, from, tick, minSpan = Luna.WHOLE_NOTE / 4) {
    if (!view || !(from >= view.start && from < view.end) || tick < view.end) return view;
    return this.clampView({ start: tick, end: tick + (view.end - view.start) }, span, minSpan);
  },

  /**
   * Put the play start, the loop and the edit selection on a timeline click or drag: the play
   * start, loop start and selection start go to the earlier tick, the loop stop and selection
   * stop to the later one (the same tick for a plain click). No undo entry. While playing, the
   * playhead jumps there at once. Resolves once LUNA shows all five.
   */
  async locateRange(session, fromTick, toTick = fromTick) {
    const start = Math.round(Math.min(fromTick, toTick));
    const stop = Math.round(Math.max(fromTick, toTick));
    const t = session.transport;
    const ctx = session.context;
    const want = [[t.playStart, start], [t.loopStart, start], [t.loopStop, stop], [ctx.selectionStart, start], [ctx.selectionStop, stop]];
    await Promise.all(want.map(([prop, v]) => (prop.value === v ? undefined : prop.set(v))));
    if (t.playing.value === true) await t.sync('now');
    await Luna.settle(() => want.every(([prop, v]) => prop.value === v), 'locate');
  },

  /** Clips on a track's active playlist, in time order, as `{ clip, start, stop }` ticks. */
  timelineClips(session, track) {
    const lane = session.playlistFor(track);
    if (!lane) return [];
    return lane.clips.items
      .map((clip) => ({ clip, start: clip.start.value, stop: clip.stop.value }))
      .filter((c) => Number.isFinite(c.start) && Number.isFinite(c.stop) && c.stop > c.start)
      .sort((a, b) => a.start - b.start);
  },
};

globalThis.AddOnLogic = AddOnLogic;
