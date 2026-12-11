// StudioLo: DOM wiring. Connects to LUNA, follows the focused session and builds the page
// from what logic.js computes; every engine action goes through AddOnLogic. Every listener
// returned by onChange is kept so it can be released when the session changes.

const $ = (id) => document.getElementById(id);
let luna;
let session;
let generation = 0; // bumps on every session bind, so a stale async bind stops early

// Session-level listeners, released when the session switches.
let releases = [];
const keep = (u) => releases.push(u);
const release = () => {
  for (const u of releases) u();
  releases = [];
};

function say(text, error = false) {
  $('status').textContent = text;
  $('status').classList.toggle('error', error);
}
/** An error as one line of text. */
const errText = (e) => String(e?.message || e);
const report = (e) => say(errText(e), true);

// ------------------------------------------------------------------ popups

const POPUPS = ['sessionPop', 'trackPop', 'trackMenu', 'inputMenu', 'fxPanel', 'presetPanel'];
function closePopups() {
  for (const id of POPUPS) $(id).hidden = true;
  closeFxPanel();
  closePresetPanel();
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && POPUPS.some((id) => !$(id).hidden)) {
    e.preventDefault();
    closePopups();
  }
});
document.addEventListener('pointerdown', (e) => {
  for (const pop of POPUPS.map($)) {
    if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('[data-opens]')) pop.hidden = true;
  }
  if ($('fxPanel').hidden) closeFxPanel();
});

// Track menu: right-click a track's name tape or the timeline's label ------------------------

let menuTrack = null; // the track the open menu acts on
function openTrackMenu(e, track) {
  if (!session || !(track instanceof Luna.Track)) return;
  e.preventDefault();
  e.stopPropagation();
  closePopups();
  menuTrack = track;
  const menu = $('trackMenu');
  menu.querySelector('.title').textContent = track.name.value ?? track.id;
  menu.hidden = false;
  const { width, height } = menu.getBoundingClientRect();
  menu.style.left = `${Math.max(8, Math.min(e.clientX, window.innerWidth - width - 8))}px`;
  menu.style.top = `${Math.max(8, Math.min(e.clientY, window.innerHeight - height - 8))}px`;
  $('deleteTrack').focus();
}
$('deleteTrack').onclick = () => {
  const track = menuTrack;
  closePopups();
  menuTrack = null;
  if (!track || !session) return;
  say(`deleting ${track.name.value ?? track.id}…`);
  AddOnLogic.deleteTrack(session, track).then(() => say(''), report);
};
// Input menu: the INPUT button at the top of an audio track lists the device inputs that match
// its format, the current one ticked. The list is read from LUNA each time it opens.
let inputTrack = null;
let knownInputs = []; // the device inputs as last read, to name an input before LUNA describes it
async function openInputMenu(button, track) {
  if (!session || !luna) return;
  if (!$('inputMenu').hidden && inputTrack === track) return closePopups();
  closePopups();
  inputTrack = track;
  const menu = $('inputMenu');
  const list = menu.querySelector('.items');
  menu.querySelector('.title').textContent = `Input · ${track.name.value ?? track.id}`;
  list.replaceChildren(Object.assign(document.createElement('div'), { className: 'note', textContent: 'Reading inputs…' }));
  const r = button.getBoundingClientRect();
  menu.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - 230))}px`;
  menu.style.top = `${r.bottom + 4}px`;
  menu.hidden = false;
  let inputs;
  try {
    knownInputs = await luna.audioInputs();
    inputs = AddOnLogic.inputChoices(track, knownInputs);
  } catch (err) {
    list.replaceChildren(Object.assign(document.createElement('div'), { className: 'note', textContent: errText(err) }));
    return;
  }
  if (inputTrack !== track || menu.hidden) return;
  const current = track.inputNodeUid.value;
  list.replaceChildren(...(inputs.length ? inputs.map((input) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.setAttribute('role', 'menuitemradio');
    item.setAttribute('aria-checked', String(input.uid === current));
    item.className = input.uid === current ? 'current' : '';
    item.textContent = input.name;
    if (input.inUse && input.uid !== current) item.title = 'Another track also uses this input';
    item.onclick = () => {
      closePopups();
      AddOnLogic.setInput(track, input.uid).catch(report);
    };
    return item;
  }) : [Object.assign(document.createElement('div'), { className: 'note', textContent: 'No inputs of this format.' })]));
  list.querySelector('.current')?.scrollIntoView({ block: 'nearest' });
}

$('tlName').addEventListener('contextmenu', (e) => openTrackMenu(e, session && AddOnLogic.timelineTrack(session, shownTrackId)));

// Session selector --------------------------------------------------------

let choices = [];

function showTab(which) {
  $('tabOpen').classList.toggle('on', which === 'open');
  $('tabNew').classList.toggle('on', which === 'new');
  $('paneOpen').hidden = which !== 'open';
  $('paneNew').hidden = which !== 'new';
  (which === 'open' ? $('sessionSearch') : $('newSessionName')).focus();
}

function renderChoices() {
  const list = $('sessionList');
  const shown = AddOnLogic.filterChoices(choices, $('sessionSearch').value);
  if (shown.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = choices.length ? 'No matching sessions' : 'No recent sessions';
    list.replaceChildren(li);
    return;
  }
  list.replaceChildren(
    ...shown.map((c) => {
      const li = document.createElement('li');
      li.className = `${c.isOpen ? 'open' : ''} ${c.online ? '' : 'offline'}`;
      li.title = c.online ? c.path : `${c.path} (offline)`;
      li.innerHTML = '<span class="n"></span><span class="when"></span>';
      li.querySelector('.n').textContent = c.name;
      li.querySelector('.when').textContent = c.lastOpened ? new Date(c.lastOpened).toLocaleDateString() : '';
      if (c.online) li.onclick = () => openChoice(c);
      return li;
    }),
  );
}

async function openChoice(c) {
  closePopups();
  if (c.isOpen && AddOnLogic.holdsPackage(shownSession, c.uid)) return; // already in the deck
  say(c.isOpen ? '' : `opening ${c.name}…`);
  try {
    await swapTape(c.name, () => AddOnLogic.openSession(luna, c.uid));
    say('');
  } catch (e) {
    report(e);
  }
}

$('sessionBtn').dataset.opens = 'session';
$('sessionBtn').onclick = async () => {
  if (tapeBusy) return; // a tape is going in or out
  const pop = $('sessionPop');
  if (!pop.hidden) return closePopups();
  closePopups();
  pop.style.left = `${$('sessionBtn').offsetLeft}px`; // open under the cassette
  pop.hidden = false;
  $('sessionSearch').value = '';
  $('newSessionName').value = '';
  $('newSessionError').textContent = '';
  showTab('open');
  choices = [];
  $('sessionList').innerHTML = '<li class="empty">Loading…</li>';
  try {
    choices = await AddOnLogic.loadSessionChoices(luna);
    renderChoices();
  } catch (e) {
    $('sessionList').innerHTML = '';
    report(e);
  }
};
$('tabOpen').onclick = () => showTab('open');
$('tabNew').onclick = () => showTab('new');
$('sessionSearch').oninput = renderChoices;
$('newSessionName').oninput = () => {
  const v = $('newSessionName').value;
  $('newSessionError').textContent = v ? AddOnLogic.sessionNameError(v) ?? '' : '';
};
$('paneNew').onsubmit = async (e) => {
  e.preventDefault();
  const name = $('newSessionName').value;
  const error = AddOnLogic.sessionNameError(name);
  $('newSessionError').textContent = error ?? '';
  if (error) return;
  closePopups();
  say(`creating ${name.trim()}…`);
  try {
    await swapTape(name.trim(), () => AddOnLogic.createSession(luna, name));
    say('');
  } catch (err) {
    report(err);
  }
};

// Add audio track -----------------------------------------------------------

let stereo = false;
const setFormat = (s) => {
  stereo = s;
  $('fmtMono').classList.toggle('on', !s);
  $('fmtStereo').classList.toggle('on', s);
};
$('fmtMono').onclick = () => setFormat(false);
$('fmtStereo').onclick = () => setFormat(true);
$('trackCancel').onclick = closePopups;

function openTrackPopup(anchor) {
  if (!session) return;
  closePopups();
  const pop = $('trackPop');
  const r = anchor.getBoundingClientRect();
  pop.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - 270))}px`;
  pop.style.top = `${r.bottom + 4}px`;
  $('trackName').value = '';
  $('trackName').placeholder = AddOnLogic.nextAudioTrackName(session);
  $('trackError').textContent = '';
  setFormat(false);
  pop.hidden = false;
  $('trackName').focus();
}
$('addTrack').dataset.opens = 'track';
$('addTrack').onclick = () => ($('trackPop').hidden ? openTrackPopup($('addTrack')) : closePopups());

// Download the session (wasm engine only), from the icon in the deck's top-right corner -------
// Zipping takes a moment, and the browser only saves a download started inside a click. When
// zipping outlasts the click's user activation, the icon lights amber for a second click that
// saves the zip. Progress and failures go to the status line.

let pendingZip = null; // zipped, waiting for the click that saves it
let zipping = false;

function paintDownload() {
  const button = $('downloadBtn');
  button.disabled = zipping;
  button.classList.toggle('zipping', zipping);
  button.classList.toggle('ready', Boolean(pendingZip));
  const label = zipping ? 'Zipping the session…' : pendingZip ? `Save ${pendingZip.filename}` : 'Download session';
  button.setAttribute('aria-label', label);
  button.title = zipping || pendingZip ? label : 'Download the session as a ZIP of its .luna folder';
}

function saveZip(zip) {
  zip.save();
  say(`downloaded ${zip.filename}`);
}

$('downloadBtn').onclick = () => void downloadSession();

async function downloadSession() {
  if (pendingZip) {
    const zip = pendingZip;
    pendingZip = null;
    saveZip(zip);
    return;
  }
  if (!session || zipping) return;
  const s = session;
  const gen = generation;
  zipping = true;
  paintDownload();
  say('zipping the session…');
  try {
    const zip = await AddOnLogic.zipSession(luna, s);
    if (gen !== generation) return; // the session changed while it zipped
    if (navigator.userActivation?.isActive === false) {
      pendingZip = zip;
      say('session zipped: click Download again to save it');
    } else {
      saveZip(zip);
    }
  } catch (e) {
    if (gen === generation) say(AddOnLogic.downloadError(e), true);
  } finally {
    zipping = false;
    paintDownload();
  }
}
$('trackPop').onsubmit = async (e) => {
  e.preventDefault();
  const s = session;
  if (!s) return;
  closePopups();
  try {
    const track = await AddOnLogic.addAudioTrack(s, { name: $('trackName').value, stereo });
    // The new track comes with its EQ (LUNA Channel) and its Reverb and Delay sends set up; a step that
    // fails is reported, and the track stays.
    await AddOnLogic.setupChannel(luna, s, track).catch(report);
    await flushStrips();
    document.querySelector(`.strip[data-id="${CSS.escape(track.id)}"]`)?.scrollIntoView({ inline: 'nearest', behavior: 'smooth' });
  } catch (err) {
    report(err);
  }
};

// Add instrument track ------------------------------------------------------
// As Moon Walker's Add Track: a browser of LUNA's instrument track presets and instrument
// presets (AddOnLogic.trackPresetPicker). The first pick makes an instrument track, later picks
// replace its preset; Done (or a double-click on a preset) closes it. After each pick the track is
// set up as Add > Track sets up an audio track: LUNA Channel's EQ and the Reverb and Delay sends
// (a track preset may bring its own inserts and sends; steps already in place write nothing).

let picker;
let pickerOffs = [];
let picking = false;
/** The last pick, so the second click of a double-click can wait for it. */
let pickDone = Promise.resolve();
/** The tag group whose tags show, by name; kept between openings. */
let presetTab;

/** Open the browser: for a new instrument track, or with `target` on that track's preset. */
async function openPresetPanel(target) {
  if (!session || picker) return;
  closePopups();
  picker = AddOnLogic.trackPresetPicker(luna, session, { target });
  const sel = picker.selection;
  $('presetSearch').value = '';
  $('presetPanel').hidden = false;
  $('presetSearch').focus();
  renderPresetPanel();
  for (const prop of [sel.presets, sel.groups, sel.tags, sel.error, sel.loading]) pickerOffs.push(prop.onChange(renderPresetPanel));
  await sel.ready().catch(report);
  renderPresetPanel();
}

function closePresetPanel() {
  for (const off of pickerOffs) off();
  pickerOffs = [];
  picker?.dispose();
  picker = undefined;
  picking = false;
  $('presetPanel').hidden = true;
}

/** Make the track from `row`, or replace the made track's preset with it. */
async function pickPreset(row) {
  if (!picker || picking) return;
  const p = picker;
  const s = session;
  const making = !p.target;
  picking = true;
  renderPresetPanel();
  try {
    const track = await p.pick(row);
    if (!track) return say(`${row.name} made no track`, true);
    await AddOnLogic.setupChannel(luna, s, track).catch(report);
    if (making && picker === p) {
      // Keep the browser on the new track as its preset and name change, and show its strip.
      pickerOffs.push(track.presetUid.onChange(renderPresetPanel), track.name.onChange(renderPresetPanel));
      await flushStrips();
      document.querySelector(`.strip[data-id="${CSS.escape(track.id)}"]`)?.scrollIntoView({ inline: 'nearest', behavior: 'smooth' });
    }
  } catch (e) {
    report(e);
  } finally {
    if (picker === p) {
      picking = false;
      renderPresetPanel();
    }
  }
}

function renderPresetPanel() {
  if (!picker) return;
  const sel = picker.selection;
  const target = picker.target;
  const targetName = target && (target.name.value ?? target.id);
  $('presetTitle').textContent = target ? `Presets for ${targetName}` : 'New Instrument Track';
  $('presetDone').textContent = target ? 'Done' : 'Cancel';
  const rows = sel.presets.items;
  $('presetCount').textContent = sel.loading.value && !rows.length ? 'Loading…' : `${rows.length} preset${rows.length === 1 ? '' : 's'}`;
  renderPresetTags(sel);
  const choices = AddOnLogic.presetChoices(rows, target);
  $('presetList').replaceChildren(
    ...choices.map((c, i) => {
      const li = document.createElement('li');
      li.className = `${rows[i].isInstrumentPreset ? 'instrument' : ''} ${c.current ? 'current' : ''} ${picking ? 'busy' : ''}`;
      li.innerHTML = '<span class="n"></span><span class="k"></span>';
      li.querySelector('.n').textContent = c.name + (c.user ? ' (user)' : '');
      li.querySelector('.k').textContent = c.kind;
      li.title = `${target ? `Replace ${targetName}'s preset with ${c.name}` : `New instrument track from ${c.name}`}; double-click to close too`;
      li.onclick = (e) => {
        // The second click of a double-click closes the browser once the first one's pick is done.
        if (e.detail > 1) return pickDone.then(closePresetPanel);
        if (!picking) pickDone = pickPreset(rows[i]);
      };
      return li;
    }),
  );
  if (!choices.length && !sel.loading.value) {
    $('presetList').append(Object.assign(document.createElement('li'), { className: 'empty', textContent: sel.error.value ? errText(sel.error.value) : 'No instrument presets match' }));
  }
}

/** Selected tags first (click one to remove it), then a tab per tag group and the open group's tags. */
function renderPresetTags(sel) {
  const groups = sel.groups.value ?? [];
  const chosen = sel.tags.value ?? [];
  $('presetTags').hidden = !groups.length;
  if (!groups.length) return;
  if (!groups.some((g) => g.name === presetTab)) presetTab = groups[0].name;

  const label = Object.assign(document.createElement('span'), { className: 'label print', textContent: 'Tags' });
  const chips = chosen.map((tag) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'tag', textContent: tag, title: `Remove ${tag}` });
    b.onclick = () => sel.toggleTag(tag);
    return b;
  });
  if (chips.length) {
    const clear = Object.assign(document.createElement('button'), { type: 'button', className: 'clear', textContent: 'Clear', title: 'Remove every selected tag' });
    clear.onclick = () => sel.tags.set([]);
    $('presetChosen').replaceChildren(label, ...chips, clear);
  } else {
    $('presetChosen').replaceChildren(label, Object.assign(document.createElement('span'), { className: 'none', textContent: 'None selected: pick tags below' }));
  }

  $('presetTabs').replaceChildren(
    ...groups.map((group) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: group.name, className: group.name === presetTab ? 'on' : '' });
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(group.name === presetTab));
      // How many of this group's tags are selected, so a hidden tab still shows it filters.
      const count = group.tags.filter((t) => chosen.includes(t)).length;
      if (count) b.append(Object.assign(document.createElement('span'), { className: 'n', textContent: String(count) }));
      b.onclick = () => {
        presetTab = group.name;
        renderPresetTags(sel);
      };
      return b;
    }),
  );

  const open = groups.find((g) => g.name === presetTab);
  $('presetGroupTags').replaceChildren(
    ...(open?.tags ?? []).map((tag) => {
      const on = chosen.includes(tag);
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: tag, className: `tag ${on ? 'on' : ''}`, title: on ? `Remove ${tag}` : `Only presets tagged ${tag}` });
      b.onclick = () => sel.toggleTag(tag);
      return b;
    }),
  );
}

$('addInstrument').dataset.opens = 'instrument';
$('addInstrument').onclick = () => void openPresetPanel();
$('presetDone').onclick = closePresetPanel;
$('presetPanel').onclick = (e) => {
  if (e.target === $('presetPanel')) closePresetPanel();
};
$('presetSearch').oninput = () => picker?.selection.search.set($('presetSearch').value);

// Effect panel: the Settings button under an effect bus's name opens that bus's Reverb or
// Delay settings (LUNA Channel's module in its console slot): On, Type, switches and knobs.
// Its bindings are its own, released when it closes; the strips' rebuilds leave it alone.
let fxBindings = null;
let fxChannel = null;
function closeFxPanel() {
  document.body.classList.remove('fxopen');
  fxBindings?.dispose();
  fxBindings = null;
  fxChannel = null;
  document.querySelectorAll('.fxedit[aria-expanded="true"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
}
function openFxPanel(button, ch) {
  if (!$('fxPanel').hidden && fxChannel === ch) return closePopups();
  closePopups();
  const panel = AddOnLogic.fxPanel(ch);
  if (!panel) return;
  fxChannel = ch;
  fxBindings = new Luna.Bindings();
  const b = fxBindings;
  const pop = $('fxPanel');
  pop.className = `popup fxpanel ${panel.color}`;
  pop.setAttribute('aria-label', `${panel.title} settings, ${ch.name.value ?? ch.id}`);
  pop.querySelector('.fxtitle').textContent = panel.title;
  const busName = pop.querySelector('.fxbus');
  const renderBus = () => (busName.textContent = ch.name.value ?? ch.id);
  renderBus();
  b.on(ch.name, renderBus);

  // On: the module's slot power, lit like a switch.
  const power = pop.querySelector('.fxpower');
  const renderPower = () => {
    const on = panel.power.real.value === true;
    power.classList.toggle('on', on);
    power.setAttribute('aria-pressed', String(on));
    pop.classList.toggle('off', !on);
  };
  renderPower();
  b.on(panel.power.real, renderPower);
  power.onclick = () => AddOnLogic.toggleSwitch(panel.power).catch(report);

  // Type: one button per option, the current one lit.
  const types = pop.querySelector('.fxtypes');
  types.replaceChildren(...panel.type.options.map((label) => {
    const t = document.createElement('button');
    t.type = 'button';
    t.textContent = label;
    t.onclick = () => AddOnLogic.setFxType(panel, label).catch(report);
    return t;
  }));
  const renderType = () => {
    for (const t of types.children) {
      const on = t.textContent === panel.type.control.display.value;
      t.classList.toggle('on', on);
      t.setAttribute('aria-pressed', String(on));
    }
  };
  renderType();
  b.on(panel.type.control.display, renderType);

  // Switches (Sync): a lit button each.
  const switches = pop.querySelector('.fxswitches');
  switches.replaceChildren(...panel.switches.map(({ label, control }) => {
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'fxswitch';
    sw.textContent = label;
    const render = () => {
      const on = control.real.value === true;
      sw.classList.toggle('on', on);
      sw.setAttribute('aria-pressed', String(on));
    };
    render();
    b.on(control.real, render);
    sw.onclick = () => AddOnLogic.toggleSwitch(control).catch(report);
    return sw;
  }));
  switches.hidden = panel.switches.length === 0;

  // Knobs: drag up to turn, double-click resets, arrow keys nudge; LUNA's own reading below.
  const knobGrid = pop.querySelector('.fxknobs');
  const knobs = panel.knobs;
  knobGrid.replaceChildren(...knobs.map(({ label, control }, i) => {
    const cell = document.createElement('div');
    cell.className = 'fxknob';
    // The reading is a text box: click it to type a value. Its text selects only from inside
    // it, and a selection never runs on into a neighbour's.
    cell.innerHTML = `<span class="knob ${panel.color}"><span class="cap"></span></span><input class="val" type="text" spellcheck="false" autocomplete="off"><span class="print"></span>`;
    const knob = cell.querySelector('.knob');
    const val = cell.querySelector('.val');
    cell.querySelector('.print').textContent = label;
    Luna.bindDrag(knob, control, {
      bindings: b,
      onError: report,
      pixelsPerUnit: 200,
      step: 0.01,
      label: `${panel.title} ${label}`,
      render: (v) => knob.style.setProperty('--turn', `${(v - 0.5) * 300}deg`),
    });
    val.setAttribute('aria-label', `${panel.title} ${label} value`);
    val.title = 'Type a value; Enter sets it, Escape cancels';
    // Typing: the field shows LUNA's reading until it is focused, then keeps what is typed.
    // Enter (or leaving the field) sets the value; Escape puts the reading back. Either way
    // the field lets go of the keyboard, so LUNA's shortcuts work again.
    let editing = false;
    const renderVal = () => {
      if (editing) return;
      const text = control.display.value ?? '';
      if (val.value !== text) val.value = text;
    };
    const finish = () => {
      editing = false;
      renderVal();
    };
    const commit = async () => {
      if (!editing) return;
      const typed = val.value;
      editing = false;
      if (typed.trim() === (control.display.value ?? '').trim()) return renderVal();
      try {
        await AddOnLogic.enterFxValue(luna, knobs[i], typed);
        say('');
      } catch (err) {
        report(err);
      }
      renderVal();
    };
    val.addEventListener('focus', () => {
      editing = true;
      val.select();
    });
    val.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        e.preventDefault();
        void commit();
        val.blur();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        finish();
        val.blur();
      }
    });
    val.addEventListener('blur', () => void commit());
    renderVal();
    b.on(control.display, renderVal);
    return cell;
  }));

  pop.hidden = false;
  // Only the knobs' readings select while the panel is open (see body.fxopen); drop any
  // selection made before it opened.
  document.body.classList.add('fxopen');
  window.getSelection()?.removeAllRanges();
  button.setAttribute('aria-expanded', 'true');
  const r = button.getBoundingClientRect();
  const { width, height } = pop.getBoundingClientRect();
  pop.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - width - 8))}px`;
  pop.style.top = `${Math.max(8, Math.min(r.bottom + 4, window.innerHeight - height - 8))}px`;
  power.focus();
}
$('fxClose').onclick = closePopups;

// ------------------------------------------------------------------ transport

function bindTransport(s) {
  const t = s.transport;
  // The location pushes many times a second while playing, so it repaints the counter only.
  // Rewriting the play button's text on each push replaced its text node mid-click, and
  // WebKit (LUNA's page view on macOS) drops a click whose pressed node goes away: the
  // button could not stop playback. Touch the DOM only when the text actually changes.
  const setText = (el, text) => {
    if (el.textContent !== text) el.textContent = text;
  };
  const paintCounter = () => setText($('counter'), AddOnLogic.barBeatText(t));
  const paint = () => {
    const playing = t.playing.value === true;
    $('play').classList.toggle('on', playing);
    setText($('play'), playing ? '❚❚' : '▶');
    document.body.classList.toggle('playing', playing);
    $('rec').classList.toggle('on', AddOnLogic.recordState(s).recording);
    const looping = t.looping.value === true;
    $('loop').classList.toggle('on', looping);
    $('loop').setAttribute('aria-pressed', String(looping));
    paintCounter();
  };
  paint();
  keep(t.playing.onChange(paint));
  keep(t.location.onChange(paintCounter));
  bindTempo(s);
  keep(t.recordEnabled.onChange(paint));
  keep(t.looping.onChange(paint));
  $('play').onclick = () => t.toggle().catch(report);
  $('stop').onclick = () => t.stop().catch(report);
  $('rtz').onclick = () => AddOnLogic.returnToZero(s).catch(report);
  $('rec').onclick = () => t.toggleRecord().catch(report);
  $('loop').onclick = () => AddOnLogic.toggleLoop(s).catch(report);
  bindClick(s);
}

/**
 * TEMPO: the BPM in effect at the playhead, with - and + keys (1 BPM, or 0.1 with Shift) and
 * double-click to type a value. Writes change the tempo event in effect there, as LUNA's own
 * tempo field does. The readout follows the playhead and every tempo event.
 */
function bindTempo(s) {
  const readout = $('tempo');
  let editing = false;
  const paint = () => {
    if (editing) return;
    const text = AddOnLogic.tempoText(AddOnLogic.tempoAtPlayhead(s));
    if (readout.textContent !== text) readout.textContent = text;
  };
  let rowOffs = [];
  const wireRows = () => {
    for (const off of rowOffs) off();
    rowOffs = s.musical.tempoMap.items.map((row) => row.tempo.onChange(paint));
    paint();
  };
  keep(() => { for (const off of rowOffs) off(); });
  keep(s.transport.location.onChange(paint));
  keep(s.musical.tempoMap.onChange(wireRows));
  void s.musical.ready().then(wireRows, report);
  paint();
  const nudge = (sign) => (e) => AddOnLogic.nudgeTempo(s, sign * (e.shiftKey ? 0.1 : 1)).catch(report);
  $('tempoDown').onclick = nudge(-1);
  $('tempoUp').onclick = nudge(1);
  readout.ondblclick = () => {
    if (editing) return;
    editing = true;
    const input = document.createElement('input');
    input.className = 'tempoedit';
    input.value = readout.textContent;
    input.inputMode = 'decimal';
    input.setAttribute('aria-label', 'Tempo in BPM');
    readout.replaceChildren(input);
    input.focus();
    input.select();
    const finish = (save) => {
      if (!editing) return;
      editing = false;
      const text = input.value;
      readout.replaceChildren();
      paint();
      if (save && AddOnLogic.parseTempo(text) !== AddOnLogic.parseTempo(readout.textContent)) AddOnLogic.setTempo(s, text).catch(report);
    };
    input.onkeydown = (e) => {
      e.stopPropagation(); // typing digits or Space must not reach the transport shortcuts
      if (e.key === 'Enter') { e.preventDefault(); finish(true); }
      if (e.key === 'Escape') { e.preventDefault(); finish(false); }
    };
    input.onblur = () => finish(true);
  };
}

/** The CLICK key follows the CLICK track's mute, and rebinds if that track appears later. */
function bindClick(s) {
  let off = () => {};
  let bound;
  const paint = () => {
    const on = AddOnLogic.clickOn(bound);
    $('click').classList.toggle('on', on);
    $('click').setAttribute('aria-pressed', String(on));
    $('click').disabled = !bound;
  };
  const rebind = async () => {
    const track = AddOnLogic.clickTrack(s);
    if (track === bound) return;
    off();
    off = () => {};
    bound = track;
    if (track) {
      await track.loadStrip().catch(() => undefined);
      if (bound !== track) return;
      off = track.mute.real.onChange(paint);
    }
    paint();
  };
  keep(() => off());
  keep(s.tracks.onChange(() => void rebind()));
  paint();
  void rebind();
  $('click').onclick = () => AddOnLogic.toggleClick(s).catch(report);
}

// ------------------------------------------------------------------ mixer

// Strip-level listeners, faders and knobs. Luna.Bindings releases them on every rebuild, and
// holds a rebuild asked for while a fader or knob is dragged or a name edited until the last
// one ends; rebuilds asked for meanwhile collapse into one. A new group per session.
let strips = new Luna.Bindings();
let building = Promise.resolve();

/** Rebuild the strips now, or once no drag or name edit is active. */
function renderStrips() {
  const group = strips;
  const gen = generation;
  const render = async () => {
    const s = session;
    const list = AddOnLogic.channels(s);
    await Promise.all(list.map((ch) => Promise.all([ch.loadStrip(), AddOnLogic.loadEq(ch), AddOnLogic.loadFx(s, ch)]).catch(() => undefined)));
    if (gen !== generation) return;
    if (group.busy) { void group.whenIdle(render); return; } // a drag began while loading
    group.clear();
    const host = $('strips');
    const tracks = list.filter((ch) => ch instanceof Luna.Track);
    const buses = list.filter((ch) => !(ch instanceof Luna.Track));
    host.replaceChildren(...tracks.map((ch, i) => strip(ch, String(i + 1))), ...buses.map((ch) => strip(ch)));
    paintFocus();
    layoutBay(true);
  };
  building = group.whenIdle(render).catch(report);
  return building;
}
const flushStrips = () => building;

const STRIP_FADER_MIN_PX = 130; // a bay shorter than this shows gain knobs instead of faders

/**
 * Size the fader bay: every module's upper section takes the tallest one's natural height, so
 * the bay starts under the switches, and the faders and meters take the travel left down to
 * the timeline. `remeasure` re-reads the upper sections (after a render); a resize only
 * re-reads the fader travel.
 */
function layoutBay(remeasure = false) {
  const host = $('strips');
  const uppers = host.querySelectorAll('.upper');
  if (!uppers.length) return;
  if (remeasure) {
    for (const u of uppers) u.classList.add('measuring');
    const tallest = Math.max(...Array.from(uppers, (u) => u.offsetHeight));
    for (const u of uppers) u.classList.remove('measuring');
    host.style.setProperty('--upper-h', `${tallest}px`);
  }
  const bay = host.querySelector('.bay');
  if (bay) {
    host.style.setProperty('--bay-top', `${bay.offsetTop}px`);
    // Too little height for a fader: every strip shows a gain knob instead.
    host.classList.toggle('compact', document.querySelector('main').clientHeight - bay.offsetTop < STRIP_FADER_MIN_PX);
  }
  const row = host.querySelector('.faderrow');
  if (row) host.style.setProperty('--fader-h', `${row.clientHeight}px`);
}
new ResizeObserver(() => layoutBay()).observe(document.querySelector('main'));

/** Mark the strip LUNA has focused; follows clicks here and in LUNA. */
function paintFocus() {
  const id = session && AddOnLogic.focusedId(session);
  for (const el of $('strips').querySelectorAll('.strip')) el.classList.toggle('focused', el.dataset.id === id);
}

// The four-band EQ (12 kHz, 2.5 kHz, 400 Hz, 60 Hz) is LUNA Channel's EQ, in the channel's
// console slot: without LUNA Channel there the bands sit dimmed at noon and a click (or Enter)
// inserts it there (replacing another console plugin), EQ only, with those four bands set up;
// with it in place each knob drives that band's gain. See wireEq. The reverb and delay knobs
// are sends to the session's Reverb and Delay aux buses: unrouted they sit dimmed and fully off,
// and a click creates the bus (LUNA Channel in its console slot as that one effect, fully wet)
// if need be and routes a send there; routed, each drives its send's gain. See wireFx.
// The EQ and the effect sends are columns of larger knobs, one above the next, each with its
// label printed underneath: EQ bands at noon, sends fully off. Only tracks show the sends; a
// bus strip keeps the FX block as an invisible spacer, so its pan lines up with the tracks'.
const eqBand = ([label, color, turn]) => `<div class="eqband"><span class="knob eq deco ${color}" style="--turn:${turn}deg"><span class="cap"></span></span><span class="print">${label}</span></div>`;
const EQ_KNOBS = [
  '<div class="ksection print" aria-hidden="true">EQ</div>',
  `<div class="eqgrid" aria-hidden="true">${AddOnLogic.EQ_BANDS.map((b) => eqBand([b.label, 'orange', 0])).join('')}</div>`,
].join('');
const FX_KNOBS = [
  '<div class="ksection print" aria-hidden="true">FX</div>',
  `<div class="eqgrid fx" aria-hidden="true">${AddOnLogic.FX_SENDS.map((fx) => eqBand([fx.label, fx.color, -150])).join('')}</div>`,
].join('');
const FX_SPACER = `<div class="fxspacer" aria-hidden="true">${FX_KNOBS}</div>`;

/**
 * The EQ block follows LUNA Channel in the channel's console slot. With it there, each knob
 * drives its band's gain (normalized, one undo entry per drag, double-click resets); without it
 * the bands dim and the block becomes a button that inserts it there. LUNA Channel coming or
 * going in that slot rebuilds the strips. renderStrips loads the effects and LUNA Channel's
 * controls before this runs.
 */
function wireEq(el, ch) {
  const eq = el.querySelector('.eqgrid:not(.fx)');
  if (!eq) return;
  const strip = AddOnLogic.eqStrip(ch);
  const live = strip !== undefined;
  const slot = ch.effects.byId(AddOnLogic.EQ_SLOT);
  if (slot) {
    strips.on(slot.pluginId, () => {
      if (AddOnLogic.hasEq(ch) !== live) void renderStrips();
    });
  }
  if (strip) {
    // The plugin's parameters can land after the slot first names it: re-read them once it loads.
    strips.on(strip.effect.instanceId, () => void AddOnLogic.loadEq(ch, { reload: true }).catch(() => undefined));
    eq.removeAttribute('aria-hidden');
    eq.setAttribute('role', 'group');
    eq.setAttribute('aria-label', 'LUNA Channel EQ');
    const knobs = eq.querySelectorAll('.knob');
    AddOnLogic.eqControls(ch).forEach((control, i) => {
      const knob = knobs[i];
      knob.classList.remove('deco');
      Luna.bindDrag(knob, control, {
        bindings: strips,
        onError: report,
        pixelsPerUnit: 160,
        step: 0.02,
        label: `EQ ${AddOnLogic.EQ_BANDS[i].label} gain`,
        render: (v) => knob.style.setProperty('--turn', `${(v - 0.5) * 300}deg`),
      });
    });
    return;
  }
  eq.classList.add('dim');
  eq.removeAttribute('aria-hidden');
  eq.setAttribute('role', 'button');
  eq.setAttribute('tabindex', '0');
  eq.setAttribute('aria-label', 'Add LUNA Channel EQ');
  eq.title = 'Click to put LUNA Channel, with its EQ, in the console slot';
  const addEq = () => {
    if (!AddOnLogic.hasEq(ch)) AddOnLogic.insertEq(luna, ch).catch(report);
  };
  eq.addEventListener('click', addEq);
  eq.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    addEq();
  });
}

/**
 * The effect send knobs follow the channel's sends to the Reverb and Delay aux buses. A knob
 * whose send is routed to its bus drives that send's gain (normalized, one undo entry per
 * drag, double-click resets); otherwise it dims and becomes a button that creates the bus if
 * the session has none, routes a send there and switches it on. Only track strips have the
 * FX section (see strip). A send routed or unrouted, or a bus created, renamed or deleted,
 * rebuilds the strips. renderStrips loads the outputs and the routed sends' controls first.
 */
function wireFx(el, ch) {
  if (!AddOnLogic.canSendFx(ch)) return;
  const grid = el.querySelector('.eqgrid.fx');
  if (!grid) return;
  const s = session;
  const sendOf = (fx) => AddOnLogic.fxSend(s, ch, fx);
  const routed = AddOnLogic.FX_SENDS.map((fx) => sendOf(fx)?.id);
  const recheck = () => {
    if (AddOnLogic.FX_SENDS.some((fx, i) => sendOf(fx)?.id !== routed[i])) void renderStrips();
  };
  for (const out of ch.outputs.items) if (out.isSend) strips.on(out.destinations, recheck);
  for (const bus of s.buses.items) strips.on(bus.name, recheck);
  const bands = grid.querySelectorAll('.eqband');
  grid.removeAttribute('aria-hidden');
  grid.setAttribute('role', 'group');
  grid.setAttribute('aria-label', 'Effect sends');
  AddOnLogic.FX_SENDS.forEach((fx, i) => {
    const band = bands[i];
    const knob = band.querySelector('.knob');
    const send = sendOf(fx);
    if (send) {
      knob.classList.remove('deco');
      Luna.bindDrag(knob, send.gain, {
        bindings: strips,
        onError: report,
        pixelsPerUnit: 160,
        step: 0.02,
        label: `${fx.spec.name} send`,
        render: (v) => knob.style.setProperty('--turn', `${(v - 0.5) * 300}deg`),
      });
      return;
    }
    const exists = AddOnLogic.fxBus(s, fx) !== undefined;
    const what = exists ? `Send to the ${fx.spec.name} bus` : `Add a ${fx.spec.name} bus and send to it`;
    band.classList.add('dim');
    band.setAttribute('role', 'button');
    band.setAttribute('tabindex', '0');
    band.setAttribute('aria-label', what);
    band.title = `Click to ${what.charAt(0).toLowerCase()}${what.slice(1)}`;
    const connect = () => {
      if (!sendOf(fx)) AddOnLogic.connectFx(luna, s, ch, fx).catch(report);
    };
    band.addEventListener('click', connect);
    band.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      connect();
    });
  });
}

/** One channel module; `number` is printed at its foot (tracks), else its kind is. */
function strip(ch, number) {
  const kind = AddOnLogic.kindOf(ch);
  const el = document.createElement('div');
  el.className = `strip ${kind}${ch instanceof Luna.Track ? '' : ' bus'}`;
  el.dataset.id = ch.id;
  // Any click on the strip, controls included, focuses and selects it in LUNA.
  el.addEventListener('click', () => AddOnLogic.focusChannel(session, ch).catch(report));
  const paintColor = () => el.style.setProperty('--chcolor', AddOnLogic.cssColor(ch.color.value));
  paintColor();
  // Mono channels pan with `pan`; stereo buses with pan_left/pan_right.
  const pans = ch.main.pans;
  const recordable = AddOnLogic.canRecord(ch);
  // The master strip is its name, EQ (LUNA Channel, as on any channel), fader and meter:
  // its sends, mute, solo and pan would connect to nothing.
  const master = kind === 'master';
  // An effect bus (Reverb or Delay in LUNA Channel's console slot) gets a settings button
  // where a track has its Input button.
  const fx = AddOnLogic.fxPanel(ch);
  el.innerHTML = `
    <div class="upper">
    <div class="tape"><div class="name"></div></div>
    ${AddOnLogic.takesInput(ch)
      ? '<button class="inputsel" data-opens="input" aria-haspopup="menu"><span class="print">Input</span><span class="inname"></span></button>'
      : AddOnLogic.choosesInstrument(ch)
        ? '<button class="inputsel instsel" data-opens="instrument" aria-haspopup="dialog"><span class="print">Instrument</span><span class="inname"></span></button>'
      : fx
        ? `<button class="inputsel fxedit ${fx.color}" data-opens="fx" aria-haspopup="dialog"><span class="print">Settings</span><span class="inname">${fx.title}</span></button>`
        : '<div class="inputsel blank" aria-hidden="true"><span class="print">Input</span><span class="inname">&nbsp;</span></div>'}
    ${EQ_KNOBS}
    ${master ? '' : `${AddOnLogic.canSendFx(ch) ? FX_KNOBS : FX_SPACER}
    <div class="panblock"><div class="print">Pan</div><div class="pan ${pans.length > 1 ? 'stereo' : ''}"></div><div class="legend"><span>L</span><span>R</span></div></div>
    <div class="buttons"><button class="mute" title="Mute">M</button><button class="solo" title="Solo">S</button></div>
    ${recordable ? '<div class="buttons"><button class="arm" title="Record arm">REC</button><button class="mon" title="Input monitor">MON</button></div>' : ''}`}
    </div>
    <div class="bay">
      <div class="faderrow"><div class="fadertrack"><div class="scale" aria-hidden="true"></div><input class="fader" type="range" min="0" max="1000" step="1"></div><div class="gainknob"></div><div class="meter"><div class="clipled"></div></div></div>
      <div class="db"></div>
      <div class="chnum"></div>
    </div>`;
  const chnum = el.querySelector('.chnum');
  chnum.textContent = number ?? kind;
  chnum.classList.toggle('word', !number);

  const name = el.querySelector('.name');
  const renderName = () => {
    name.textContent = ch.name.value ?? ch.id;
    name.title = `${name.textContent} (double-click to rename)`;
  };
  renderName();
  strips.on(ch.name, renderName);
  name.ondblclick = () => editName(ch, name);
  strips.on(ch.color, paintColor);
  if (ch instanceof Luna.Track) el.querySelector('.tape').addEventListener('contextmenu', (e) => openTrackMenu(e, ch));
  const inputBtn = el.querySelector('button.inputsel:not(.fxedit, .instsel)'); // not a bus's Settings or a track's Instrument
  if (inputBtn) {
    const inName = inputBtn.querySelector('.inname');
    const renderInput = () => {
      inName.textContent = AddOnLogic.inputName(ch, knownInputs);
      inputBtn.title = `Input: ${inName.textContent} (click to change)`;
    };
    renderInput();
    strips.on(ch.inputDesc, renderInput);
    strips.on(ch.inputNodeUid, renderInput);
    inputBtn.onclick = () => void openInputMenu(inputBtn, ch);
  }
  // An instrument track's Instrument button: its preset (or plugin); a click opens the
  // instrument browser on this track, each pick replacing its preset.
  const instBtn = el.querySelector('button.instsel');
  if (instBtn) {
    const instName = instBtn.querySelector('.inname');
    const renderInstrument = () => {
      instName.textContent = AddOnLogic.instrumentName(ch);
      const plugin = ch.effects.byId('instrument')?.pluginName.value;
      instBtn.title = `Instrument: ${instName.textContent}${plugin && plugin !== instName.textContent ? ` (${plugin})` : ''} (click to change)`;
    };
    renderInstrument();
    const slot = ch.effects.byId('instrument');
    if (slot) for (const prop of [slot.presetName, slot.pluginName, slot.pluginId]) strips.on(prop, renderInstrument);
    instBtn.onclick = () => void openPresetPanel(ch);
  }
  const fxBtn = el.querySelector('button.fxedit');
  if (fxBtn) {
    fxBtn.title = `${fx.title} settings (click to open)`;
    fxBtn.onclick = (e) => {
      e.stopPropagation();
      openFxPanel(fxBtn, ch);
    };
  }

  // Pan: one knob for mono, two for stereo buses. Each drag is one undo entry.
  wireEq(el, ch);
  if (!master) {
    const panBox = el.querySelector('.pan');
    pans.forEach((c, i) => panBox.append(panKnob(c, pans.length > 1 ? ['Left', 'Right'][i] : 'Pan')));
    wireFx(el, ch);
  }

  bindFader(el, ch, strips);
  el.querySelector('.gainknob').append(gainKnob(ch, el, strips));
  bindMeter(el.querySelector('.meter'), ch, strips);
  bindSwitches(el, ch, (p, fn) => strips.on(p, fn));
  return el;
}


/**
 * Wire the fader in `root` (its .fader, .fadertrack, .scale and .db) to `ch`'s gain, for as long
 * as `bindings` lives; `root` gets .adjusting while the gain is dragged. Used by the strips and
 * the timeline head.
 */
function bindFader(root, ch, bindings) {
  // Fader: normalized 0..1 with LUNA's own dB readout, shown only while the fader is dragged.
  // Luna.bindRange makes a drag one undo entry, follows LUNA except mid-drag, and resets to
  // LUNA's default (0 dB) on double-click.
  const fader = root.querySelector('.fader');
  const db = root.querySelector('.db');
  const renderDb = () => { db.textContent = ch.gain.display.value ?? ''; };
  renderDb();
  Luna.bindRange(fader, ch.gain, {
    bindings,
    onError: report,
    onBegin: () => root.classList.add('adjusting'),
    onEnd: () => root.classList.remove('adjusting'),
  });
  bindings.on(ch.gain.display, renderDb);

  // Scale: hash marks where LUNA's taper for this fader puts each dB, redrawn when LUNA swaps the
  // taper (a summing console on a bus input) or the fader's length changes. The cap's centre
  // travels the track less half a cap (CAP_PX) at each end.
  const track = root.querySelector('.fadertrack');
  const scale = root.querySelector('.scale');
  const CAP_PX = 42; // --cap-len in index.html
  let drawnFor = '';
  const renderScale = () => {
    const travel = Math.max(0, track.clientHeight - CAP_PX);
    const key = `${ch.gain.taper.value?.name}:${travel}`;
    if (key === drawnFor) return;
    drawnFor = key;
    scale.replaceChildren(
      ...AddOnLogic.faderScale(ch.gain, travel).map((m) => {
        const mark = document.createElement('span');
        mark.className = 'mark';
        mark.style.setProperty('--n', String(m.normalized));
        mark.textContent = m.label;
        return mark;
      }),
    );
  };
  renderScale();
  bindings.on(ch.gain.taper, renderScale);
  const resized = new ResizeObserver(renderScale);
  resized.observe(track);
  bindings.add(() => resized.disconnect());
}

/** Wire the LED meter `meterEl` to `ch`'s meter, for as long as `bindings` lives. */
function bindMeter(meterEl, ch, bindings) {
  // Meter: a bar per stream, a peak line held by the page, and a clip light. LUNA holds the
  // clip flag and the wire cannot reset it, so a click only hides the light until it changes.
  const streamCount = Math.max(1, ch.meter.numStreams.value ?? 1);
  const streams = Array.from({ length: streamCount }, () => {
    const s = document.createElement('div');
    s.className = 'stream';
    s.innerHTML = '<i><u></u></i><b></b>';
    meterEl.append(s);
    return s;
  });
  // The peak line holds for HOLD_MS, then drops to the stream's current level. That release runs
  // on a timer: LUNA sends no meter updates while the level stands still (stopped, or a steady
  // signal), so waiting for the next update could leave the line held indefinitely.
  const HOLD_MS = 1500;
  const held = streams.map(() => ({ value: 0, level: 0, at: 0, timer: 0 }));
  // Levels move by transform only (see .meter .stream in index.html): <i> down by the unlit share,
  // its <u> back up by the same, and the peak line's <b> down by what is above the peak.
  const unlit = (l) => `${((1 - l) * 100).toFixed(1)}%`;
  const setLine = (i, value) => {
    held[i].value = value;
    streams[i].lastChild.style.transform = `translateY(${unlit(value)})`;
  };
  const shownOff = streams.map(() => '');
  const setBar = (i, l) => {
    const off = unlit(l);
    if (shownOff[i] === off) return;
    shownOff[i] = off;
    const bar = streams[i].firstChild;
    bar.style.transform = `translateY(${off})`;
    bar.firstChild.style.transform = `translateY(-${off})`;
  };
  const release = (i) => {
    const h = held[i];
    h.timer = 0;
    h.at = performance.now();
    setLine(i, h.level);
  };
  bindings.add(() => held.forEach((h) => clearTimeout(h.timer)));
  bindings.add(
    // meter.onChange subscribes the meter; LUNA sends it to no one else (SDK fact 262).
    ch.meter.onChange(() => {
      const levels = ch.meter.level.value ?? [];
      const now = performance.now();
      streams.forEach((_, i) => {
        const l = Math.min(1, Math.max(0, levels[i] ?? 0));
        setBar(i, l);
        const h = held[i];
        h.level = l;
        if (l >= h.value) {
          // A new peak: the line jumps to it and its hold starts now.
          clearTimeout(h.timer);
          h.timer = 0;
          h.at = now;
          setLine(i, l);
        } else if (!h.timer) {
          // Below the held peak: release it once its hold is over, updates or not.
          h.timer = setTimeout(() => release(i), Math.max(0, HOLD_MS - (now - h.at)));
        }
      });
    }),
  );
  bindings.on(ch.meter.clip, () => meterEl.classList.toggle('clip', (ch.meter.clip.value ?? []).some(Boolean)));
  meterEl.onclick = () => meterEl.classList.remove('clip');
  meterEl.title = 'Click to clear the clip light';
}

/**
 * Wire the M, S, REC and MON switches found in `root` to channel `ch`; `on(prop, fn)` subscribes
 * for as long as the caller keeps them. Used by the strips and the timeline head. Mute lives on
 * the main output, solo on the strip; REC and MON exist only on tracks that can record.
 */
function bindSwitches(root, ch, on) {
  const mute = root.querySelector('.mute');
  const solo = root.querySelector('.solo');
  if (mute && solo) {
    const soloControl = ch.controls.get('solo');
    const renderMute = () => mute.classList.toggle('on', ch.mute.on);
    const renderSolo = () => solo.classList.toggle('on', soloControl.on);
    renderMute(); renderSolo();
    on(ch.mute.real, renderMute);
    on(soloControl.real, renderSolo);
    mute.onclick = () => ch.mute.toggle().catch(report);
    solo.onclick = () => soloControl.toggle().catch(report);
  }
  const arm = root.querySelector('.arm');
  const mon = root.querySelector('.mon');
  if (arm && mon && AddOnLogic.canRecord(ch)) {
    const renderRec = () => {
      arm.classList.toggle('on', ch.recordEnabled.value === true);
      mon.classList.toggle('on', ch.inputMonitor.value === true);
      // LUNA can monitor an armed track with the switch off: show that as a ring.
      mon.classList.toggle('live', ch.inputMonitoring.value === true);
      mon.title = `Input monitor ${ch.inputMonitor.value ? 'on' : 'off'}${ch.inputMonitoring.value ? ' (monitoring now)' : ''}`;
    };
    renderRec();
    for (const p of [ch.recordEnabled, ch.inputMonitor, ch.inputMonitoring]) on(p, renderRec);
    arm.onclick = () => AddOnLogic.toggleArm(ch).catch(report);
    mon.onclick = () => AddOnLogic.toggleMonitor(ch).catch(report);
  }
}

// Rename in place: double-click the tape label, Enter or clicking away saves, Escape cancels.
function editName(ch, name) {
  const input = document.createElement('input');
  input.className = 'rename';
  input.value = ch.name.value ?? '';
  input.setAttribute('aria-label', 'Channel name');
  const gen = generation;
  const releaseHold = strips.hold();
  name.replaceWith(input);
  input.focus();
  input.select();
  let done = false;
  const finish = (save) => {
    if (done) return;
    done = true;
    input.replaceWith(name);
    releaseHold();
    if (gen !== generation) return; // the session changed underneath
    if (save && input.value.trim() !== (ch.name.value ?? '')) AddOnLogic.renameChannel(ch, input.value).catch(report);
  };
  input.onkeydown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false); }
  };
  input.onblur = () => finish(true);
}

// A rotary pan knob: drag up/right to turn clockwise, double-click centres, arrow keys nudge.
// Luna.bindDrag makes the drag one undo entry and gives the knob its slider semantics.
function panKnob(control, label) {
  const knob = document.createElement('div');
  knob.className = 'knob cream';
  knob.innerHTML = '<span class="cap"></span>';
  Luna.bindDrag(knob, control, {
    bindings: strips,
    onError: report,
    axis: 'both',
    pixelsPerUnit: 160,
    step: 0.02,
    label: label === 'Pan' ? 'Pan' : `${label} pan`,
    render: (v) => knob.style.setProperty('--turn', `${(v - 0.5) * 300}deg`),
  });
  return knob;
}

// A gain knob, for the timeline head when it is too short for a fader: drag up to turn it up,
// double-click resets to 0 dB, arrow keys nudge. `root` gets .adjusting while it is dragged, so
// the dB readout shows as it does for a fader.
function gainKnob(ch, root, bindings) {
  const knob = document.createElement('div');
  knob.className = 'knob gain';
  knob.innerHTML = '<span class="cap"></span>';
  Luna.bindDrag(knob, ch.gain, {
    bindings,
    onError: report,
    axis: 'both',
    pixelsPerUnit: 160,
    step: 0.01,
    label: 'Volume',
    onBegin: () => root.classList.add('adjusting'),
    onEnd: () => root.classList.remove('adjusting'),
    render: (v) => knob.style.setProperty('--turn', `${(v - 0.5) * 300}deg`),
  });
  return knob;
}

// ------------------------------------------------------------------ timeline

// The whole session for one track (AddOnLogic.timelineTrack): the focused channel when it is an
// audio or instrument track, else the one shown last, else the first audio track, else the first
// instrument track. Audio clips draw their waveform, MIDI clips their notes. Hidden with neither.
// While the track records, its take in progress (session.recordTakes) is drawn over its clips in
// record red, growing as LUNA records: the waveform of the file being written, or the notes as
// they are played. When recording stops the take goes and the finished clip takes its place.
// Draws gather first (clips, waveform pages) and then paint in one pass, so a superseded draw
// never shows a half-drawn canvas; the playhead repaints the last gathered scene only.
const waves = new Luna.Waveforms({ maxPages: 256 });
const REC_COLOR = '#d8463a'; // a take in progress, in the deck's record red
let shownTrackId = null; // the track the timeline showed last in this session
let tlOffs = [];         // listeners on playlists, clips and the shown track, rewired as they change
let tlScene;
let tlTicket = 0;
let tlDrawFrame = 0;
let tlPaintFrame = 0;
let tlPlayheadFrame = 0;
// The part of the span shown, { start, end } ticks, or null for all of it (AddOnLogic.clampView).
// Pinch, Cmd/Ctrl+wheel zoom about the pointer; the wheel scrolls; a zoomed view shows a scroll
// bar along its foot. Kept per session in memory only.
let tlView = null;
// The bar ruler along the timeline's top, in CSS pixels: taller, with larger numbers, once the
// timeline is at least TL_TALL_RULER_PX high.
const TL_TALL_RULER_PX = 150;
const rulerOf = (h) => (h >= TL_TALL_RULER_PX
  ? { h: 24, font: 11, text: 6, beatTop: 9, barTop: 3 }
  : { h: 16, font: 9, text: 3, beatTop: 6, barTop: 2 });
const BEAT_TICKS_PX = 48;  // a bar at least this wide shows its beats on the ruler
const TL_MIN_VIEW = Luna.WHOLE_NOTE / 4; // zoomed in no closer than a beat
let tlFollowFrom = NaN; // the playhead tick at the last paint, to page a zoomed view along with it
const tlSpan = () => ({ start: tlScene.start, end: tlScene.end });
const shownView = () => tlView ?? tlSpan();
const releaseTimeline = () => {
  for (const off of tlOffs) off();
  tlOffs = [];
};

/** Coalesce a burst of changes (a clip move pushes start and stop) into one draw per frame. */
function scheduleTimeline() {
  if (tlDrawFrame) return;
  tlDrawFrame = requestAnimationFrame(() => {
    tlDrawFrame = 0;
    void drawTimeline().catch(report);
  });
}
/** Repaint the gathered scene (a selection, a drag, the name or colour moved) once per frame. */
function scheduleTimelinePaint() {
  if (tlPaintFrame) return;
  tlPaintFrame = requestAnimationFrame(() => {
    tlPaintFrame = 0;
    paintTimeline();
  });
}
/**
 * Move the playhead once per frame. The playhead is its own element over the canvas, moved with
 * a transform, so following playback repaints nothing: WebKit (LUNA's page view on macOS) runs
 * canvas drawing through its GPU process, and redrawing the whole timeline on every location
 * push saturated it and dropped the page to a few frames a second. The canvas repaints only
 * when the view pages along with the playhead.
 */
function schedulePlayhead() {
  if (tlPlayheadFrame) return;
  tlPlayheadFrame = requestAnimationFrame(() => {
    tlPlayheadFrame = 0;
    if (!tlScene || tlScene.s !== session) return;
    followPlayhead();
    placePlayhead();
  });
}

/**
 * Listen to everything the timeline draws. The span covers every playlist's clips, so all of
 * them are watched, not just the shown track's. Rewired whenever a playlist or clip list changes.
 */
// The timeline head is the shown track's own controls: its switches, and its fader and meter
// under them (a gain knob and meter beside them when the timeline is shorter than
// TL_FADER_MIN_PX). They are bound in their own group, rebuilt only when the shown track
// changes, so clip edits that rewire the timeline never interrupt a drag.
let tlStrip = new Luna.Bindings();
let tlStripFor = null;
const TL_GAIN_HTML = `
  <div class="fadertrack"><div class="scale" aria-hidden="true"></div><input class="fader" type="range" min="0" max="1000" step="1" aria-label="Volume"></div>
  <div class="gainknob"></div>
  <div class="meter"><div class="clipled"></div></div>
  <div class="db"></div>`;
function releaseTimelineStrip() {
  tlStrip.clear();
  tlStripFor = null;
}
async function bindTimelineStrip(track) {
  if (track === tlStripFor) return;
  releaseTimelineStrip();
  tlStripFor = track;
  await track.loadStrip();
  if (tlStripFor !== track) return; // another track was shown meanwhile
  const gain = $('tlGain');
  gain.innerHTML = TL_GAIN_HTML;
  bindFader(gain, track, tlStrip);
  bindMeter(gain.querySelector('.meter'), track, tlStrip);
  gain.querySelector('.gainknob').append(gainKnob(track, gain, tlStrip));
  bindSwitches($('tlHead'), track, (p, fn) => tlStrip.on(p, fn));
  sizeTimelineGain();
}
/**
 * The meter's LED bands and the fader's travel follow the meter's height; the knob is centred on
 * the head (label and switches), so it needs the head's height.
 */
function sizeTimelineGain() {
  const meter = $('tlGain').querySelector('.meter');
  if (meter) $('tlGain').style.setProperty('--fader-h', `${meter.clientHeight}px`);
  $('timeline').style.setProperty('--tlhead-h', `${$('tlHead').offsetHeight}px`);
}
new ResizeObserver(sizeTimelineGain).observe($('tlGain'));
new ResizeObserver(sizeTimelineGain).observe($('tlHead'));

function wireTimeline(s) {
  releaseTimeline();
  const rewire = () => {
    wireTimeline(s);
    scheduleTimeline();
  };
  tlOffs.push(s.playlists.onChange(rewire));
  for (const p of s.playlists.items) {
    tlOffs.push(p.clips.onChange(rewire));
    for (const clip of p.clips.items) {
      for (const prop of [clip.name, clip.start, clip.stop, clip.sourceStart, clip.sourceStop, clip.renderSourceUid, clip.renderState, clip.gain]) {
        tlOffs.push(prop.onChange(scheduleTimeline));
      }
    }
  }
  const track = AddOnLogic.timelineTrack(s, shownTrackId);
  if (track) {
    // The shown track's MIDI clips draw their notes: follow each clip's notes too.
    for (const clip of s.playlistFor(track)?.clips.items ?? []) {
      if (AddOnLogic.isMidiClip(clip)) tlOffs.push(clip.midi.notes.onChange(scheduleTimeline));
    }
    // Its take in progress grows as LUNA records.
    for (const take of s.recordTakes.forTrack(track)) {
      tlOffs.push(take.stop.onChange(scheduleTimeline), take.sourceStop.onChange(scheduleTimeline), take.notes.onChange(scheduleTimeline));
    }
    tlOffs.push(track.name.onChange(scheduleTimelinePaint), track.color.onChange(scheduleTimelinePaint));
    tlOffs.push(track.playlistUid.onChange(rewire));
    void bindTimelineStrip(track).catch(report);
  }
}

async function bindTimeline(s) {
  const gen = generation;
  shownTrackId = null;
  tlScene = undefined;
  tlView = null;
  clearTimeout(tlSaveTimer);
  releaseTimelineStrip();
  await Promise.all([
    s.musical.ready(),
    s.sources?.load() ?? Promise.resolve(),
    ...s.playlists.items.map((p) => p.clips.load()),
  ]);
  const saved = await AddOnLogic.loadTimelineView(s);
  if (gen !== generation) return;
  tlView = saved; // clamped to the span on the first draw
  // Which track is shown can change with focus or the track list; rewire for its name and take.
  const retarget = () => {
    wireTimeline(s);
    scheduleTimeline();
  };
  keep(s.context.lastSelectedTrack.onChange(retarget));
  keep(s.tracks.onChange(retarget));
  keep(s.recordTakes.onChange(retarget)); // a take starts or ends
  keep(s.transport.maxTick.onChange(scheduleTimeline));
  keep(s.musical.tempoMap.onChange(scheduleTimeline));
  keep(s.musical.timeSignatures.onChange(scheduleTimeline));
  keep(s.transport.location.onChange(schedulePlayhead));
  keep(s.transport.playStart.onChange(schedulePlayhead));
  keep(s.context.selectionStart.onChange(scheduleTimelinePaint));
  keep(s.context.selectionStop.onChange(scheduleTimelinePaint));
  keep(s.context.waveformZoom.onChange(scheduleTimelinePaint)); // LUNA's Zoom In/Out Waveform
  if (s.sources) {
    let known = new Set(s.sources.items.map((src) => src.id));
    keep(s.sources.onChange(() => {
      const live = new Set(s.sources.items.map((src) => src.id));
      for (const uid of known) if (!live.has(uid)) waves.invalidate(uid);
      known = live;
      scheduleTimeline();
    }));
  }
  keep(releaseTimeline);
  wireTimeline(s);
  await drawTimeline();
}

async function drawTimeline() {
  const ticket = ++tlTicket;
  const s = session;
  const track = s && AddOnLogic.timelineTrack(s, shownTrackId);
  $('timeline').hidden = !track;
  if (!track) {
    tlScene = undefined;
    return;
  }
  shownTrackId = track.id;
  const t = s.musical.timeline;
  const takes = AddOnLogic.timelineTakes(s, track);
  const span = AddOnLogic.sessionSpan(s);
  const start = span.start;
  // A take recording past the session's end widens the span as it grows.
  const end = Math.max(span.end, ...takes.map((k) => k.stop));
  tlView = AddOnLogic.clampView(tlView, { start, end }, TL_MIN_VIEW);
  const v = tlView ?? { start, end };
  // Waveforms are drawn a column per device pixel, so pick the analysis for that scale. Only the
  // part of each clip in view, and half a view either side so a scroll has it at once.
  const width = Math.max(1, $('tlCanvas').clientWidth) * (window.devicePixelRatio || 1);
  const kind = Luna.kindForScale(Math.max(1, (t.seconds(v.end) - t.seconds(v.start)) * 1e9) / width);
  const margin = (v.end - v.start) / 2;
  const clips = [];
  for (const c of AddOnLogic.timelineClips(s, track)) {
    if (AddOnLogic.isMidiClip(c.clip)) {
      // A MIDI clip has no audio: its notes, read once the clip's events have loaded.
      await c.clip.midi.ready().catch(() => undefined);
      if (ticket !== tlTicket || s !== session) return;
      clips.push({ ...c, midi: AddOnLogic.clipNotes(c.clip) });
      continue;
    }
    // No source or no analysis yet draws the clip without a waveform, never as silence.
    const audio = s.sources && Luna.clipAudio(c.clip, s.sources);
    const g0 = Math.max(c.start, v.start - margin);
    const g1 = Math.min(c.stop, v.end + margin);
    const ns0 = audio && Math.max(audio.startNs, Luna.audioNsAtTick(t, c.clip, audio, g0));
    const ns1 = audio && Math.min(audio.stopNs, Luna.audioNsAtTick(t, c.clip, audio, g1));
    const range = audio && g1 > g0 && ns1 > ns0 && (await waves.range(audio.source, Math.max(0, ns0), ns1, kind).catch(() => undefined));
    if (ticket !== tlTicket || s !== session) return;
    clips.push({ ...c, audio, range: range?.count ? range : undefined });
  }
  // Takes in progress, over the clips: drawn last, so they show on top as LUNA's do.
  for (const k of takes) {
    if (k.take.isMidi) {
      clips.push({ clip: k.take, start: k.start, stop: k.stop, midi: AddOnLogic.takeNotes(k.take), recording: true });
      continue;
    }
    const audio = k.take.audio;
    const g0 = Math.max(k.start, v.start - margin);
    const g1 = Math.min(k.stop, v.end + margin);
    const ns0 = audio && Math.max(audio.startNs, Luna.audioNsAtTick(t, k.take, audio, g0));
    const ns1 = audio && Math.min(audio.stopNs, Luna.audioNsAtTick(t, k.take, audio, g1));
    const range = audio && g1 > g0 && ns1 > ns0 && (await waves.range(audio.source, Math.max(0, ns0), ns1, kind).catch(() => undefined));
    if (ticket !== tlTicket || s !== session) return;
    clips.push({ clip: k.take, start: k.start, stop: k.stop, audio, range: range?.count ? range : undefined, recording: true });
  }
  tlScene = { s, t, track, start, end, clips };
  paintTimeline();
}

/** Repaint the last gathered scene at the canvas's current size. */
function paintTimeline() {
  const canvas = $('tlCanvas');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  if (!tlScene || tlScene.s !== session || !w) {
    placePlayhead();
    return;
  }
  followPlayhead();
  const { s, t, track, clips } = tlScene;
  const { start, end } = shownView();
  const color = AddOnLogic.cssColor(track.color.value);
  const name = track.name.value ?? track.id;
  if ($('tlName').textContent !== name) $('tlName').textContent = name;
  if ($('tlName').style.getPropertyValue('--chcolor') !== color) $('tlName').style.setProperty('--chcolor', color);
  const span = end - start;
  const x = (tick) => ((tick - start) / span) * w;

  // Bar ruler: a tick per bar, a number every `step` bars so labels stay about 40px apart.
  const ruler = rulerOf(h);
  const RULER = ruler.h;
  ctx.font = `700 ${ruler.font}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
  ctx.textBaseline = 'top';
  const first = t.barBeat(start).bar;
  const last = t.barBeat(end).bar;
  let step = 1;
  while (((step * w) / Math.max(1, last - first)) < 40) step *= 2;
  for (let bar = first; bar <= last; bar++) {
    const px = Math.round(x(t.tickAtBar(bar))) + 0.5;
    if (px > w) continue;
    // Zoomed in far enough, a short tick on every beat.
    const next = x(t.tickAtBar(bar + 1));
    // Further in, each beat is numbered bar.beat.
    if (next - px >= BEAT_TICKS_PX) {
      const beatLabels = (next - px) / Math.max(1, t.barBeat(t.tickAtBar(bar + 1) - 1).beat) >= 60;
      for (let beat = 2; ; beat++) {
        const bx = Math.round(x(t.tickAt({ bar, beat }))) + 0.5;
        if (bx >= next - 1) break;
        if (bx < 0 || bx > w) continue;
        ctx.strokeStyle = '#3b3b3e';
        ctx.beginPath();
        ctx.moveTo(bx, beatLabels ? ruler.beatTop : RULER - 3);
        ctx.lineTo(bx, RULER);
        ctx.stroke();
        const label = `${bar}.${beat}`;
        if (beatLabels && bx + 3 + ctx.measureText(label).width <= w) {
          ctx.fillStyle = '#6c6c67';
          ctx.fillText(label, bx + 3, ruler.text);
        }
      }
    }
    if (px < 0) continue;
    const text = String(bar);
    const labelled = (((bar - 1) % step) + step) % step === 0 && px + 3 + ctx.measureText(text).width <= w;
    ctx.strokeStyle = labelled ? '#6c6c67' : '#3b3b3e';
    ctx.beginPath();
    ctx.moveTo(px, labelled ? ruler.barTop : RULER - 5);
    ctx.lineTo(px, labelled ? h : RULER);
    ctx.stroke();
    if (labelled) {
      ctx.fillStyle = '#9a9a94';
      ctx.fillText(text, px + 3, ruler.text);
    }
  }

  // Clips: a block in the track colour, the waveform in dark ink over it, the name on top.
  ctx.font = '700 9px "Helvetica Neue", Helvetica, Arial, sans-serif';
  const top = RULER + 2;
  const laneH = h - top - 3;
  for (const { clip, start: s0, stop: s1, audio, range, midi, recording } of clips) {
    const x0 = Math.max(0, x(s0));
    const x1 = Math.min(w, x(s1));
    if (x1 <= 0 || x0 >= w) continue;
    ctx.fillStyle = recording ? REC_COLOR : color;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(x0, top, Math.max(1, x1 - x0), laneH);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#000a';
    ctx.strokeRect(x0 + 0.5, top + 0.5, Math.max(1, x1 - x0 - 1), laneH - 1);
    if (range) {
      // Drawn as LUNA draws it: a column per device pixel, linear at LUNA's waveform zoom times
      // the clip's gain, one lane per channel (left above right) filling the clip's height, as
      // one filled outline each.
      const px0 = Math.floor(x0);
      const cols = Luna.waveformColumns(range, Math.max(0, Math.ceil((x1 - px0) * dpr)), (i) =>
        Luna.audioNsAtTick(t, clip, audio, start + ((px0 + i / dpr) / w) * span),
        { gain: s.context.waveformZoom.value * 10 ** ((recording ? 0 : clip.gain.value ?? 0) / 20) });
      const lanes = Luna.waveformLanes(cols.channels.length, top + 1, laneH - 2, 0);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, top, x1 - x0, laneH);
      ctx.clip();
      ctx.fillStyle = '#000000a0';
      ctx.beginPath();
      cols.channels.forEach((ch, c) => Luna.traceWaveform(ctx, ch, lanes[c], px0, { columnWidth: 1 / dpr }));
      ctx.fill();
      ctx.restore();
    }
    if (midi?.notes.length) {
      // Notes as dark ink bars over the clip, as the waveform is: pitch up the clip's height,
      // scaled to the clip's own range (at least an octave, centred), under the name when there
      // is room for both.
      const nameRoom = laneH >= 40 ? 13 : 0;
      const n0 = top + 2 + nameRoom;
      const nh = Math.max(4, laneH - 4 - nameRoom);
      const rows = Math.max(12, midi.high - midi.low + 1);
      const low = midi.low - Math.floor((rows - (midi.high - midi.low + 1)) / 2);
      const rowH = nh / rows;
      const barH = Math.max(1, Math.min(rowH - (rowH > 3 ? 1 : 0), 8));
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, top, x1 - x0, laneH);
      ctx.clip();
      ctx.fillStyle = '#000000b0';
      for (const n of midi.notes) {
        const nx0 = x(n.start);
        const nx1 = x(n.stop);
        if (nx1 < x0 || nx0 > x1) continue;
        const y = n0 + nh - (n.pitch - low + 1) * rowH + (rowH - barH) / 2;
        ctx.fillRect(nx0, y, Math.max(1, nx1 - nx0 - 0.5), barH);
      }
      ctx.restore();
    }
    if (x1 - x0 > 24) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, top, x1 - x0, laneH);
      ctx.clip();
      ctx.fillStyle = '#111';
      ctx.fillText(recording ? 'Recording' : clip.name.value ?? '', x0 + 4, top + 3);
      ctx.restore();
    }
  }

  // The range being dragged, else LUNA's edit selection when it spans anything.
  const ctxSel = s.context;
  const band = tlDrag
    ? [Math.min(tlDrag.from, tlDrag.to), Math.max(tlDrag.from, tlDrag.to)]
    : [ctxSel.selectionStart.value, ctxSel.selectionStop.value];
  if (Number.isFinite(band[0]) && Number.isFinite(band[1]) && band[1] > band[0]) {
    const b0 = Math.max(0, x(band[0]));
    const b1 = Math.min(w, x(band[1]));
    ctx.fillStyle = '#ffffff38';
    ctx.fillRect(b0, top, b1 - b0, laneH);
    ctx.fillStyle = '#d9542b';
    ctx.fillRect(b0, RULER - 3, b1 - b0, 3);
  }

  // Zoomed in, a scroll bar along the foot: where the view sits in the whole session.
  if (tlView) {
    const bar = scrollBar(w, h);
    ctx.fillStyle = '#ffffff12';
    ctx.fillRect(0, bar.y, w, bar.h);
    ctx.fillStyle = tlDrag?.bar ? '#d9542bcc' : '#ffffff60';
    ctx.beginPath();
    ctx.roundRect(bar.x0, bar.y, bar.x1 - bar.x0, bar.h, bar.h / 2);
    ctx.fill();
  }

  placePlayhead();
}

/**
 * Put the playhead overlay (#tlPlayhead) at the live location while playing, the play start when
 * stopped; hidden outside the view. Only its transform changes from frame to frame.
 */
function placePlayhead() {
  const head = $('tlPlayhead');
  const canvas = $('tlCanvas');
  const tick = tlScene && tlScene.s === session ? tlScene.s.transport.tick : NaN;
  const { start, end } = tlScene ? shownView() : { start: 0, end: 0 };
  const w = canvas.clientWidth;
  const shown = Number.isFinite(tick) && tick >= start && tick <= end && end > start && w > 0;
  if (head.hidden !== !shown) head.hidden = !shown;
  if (!shown) return;
  // Sized to the canvas only when that moved (a resize, the compact layout).
  const box = `${canvas.offsetLeft}px,${canvas.offsetTop}px,${canvas.clientHeight}px`;
  if (head.dataset.box !== box) {
    head.dataset.box = box;
    head.style.left = `${canvas.offsetLeft}px`;
    head.style.top = `${canvas.offsetTop}px`;
    head.style.height = `${canvas.clientHeight}px`;
  }
  const px = Math.round(((tick - start) / (end - start)) * w);
  head.style.transform = `translateX(${px - 1}px)`;
}

// Click to put the play start, loop and selection at a point; drag to span them over a range
// (AddOnLogic.locateRange). A press that moves less than a few pixels is a click.
let tlDrag = null; // { from, to, x } in ticks while a press is down
const CLICK_PX = 3;
function tickAtEvent(e, snap = false) {
  return tickAtClientX(e.clientX, snap);
}
/** The tick at window x `clientX` on the timeline canvas (clamped to it); see tickAtEvent. */
function tickAtClientX(clientX, snap = false) {
  const r = $('tlCanvas').getBoundingClientRect();
  const px = Math.min(r.width, Math.max(0, clientX - r.left));
  const v = shownView();
  const perPx = (v.end - v.start) / Math.max(1, r.width);
  const tick = v.start + px * perPx;
  if (!snap) return tick;
  // Down to the start of the beat clicked where the ruler marks beats (a bar at least
  // BEAT_TICKS_PX wide), else of the bar.
  const t = tlScene.t;
  const bar = t.barBeat(tick).bar;
  const beats = (t.tickAtBar(bar + 1) - t.tickAtBar(bar)) / perPx >= BEAT_TICKS_PX;
  return Math.min(tlScene.end, Math.max(tlScene.start, AddOnLogic.snapTick(t, tick, beats)));
}
/** Whether a pointer event is on the ruler, where a click snaps to the bars and beats it shows. */
const onRuler = (e) => e.offsetY < rulerOf($('tlCanvas').clientHeight).h;

/** The scroll bar's track (y, h) and thumb (x0, x1) in CSS pixels, for a canvas w by h. */
const SCROLLBAR_H = 5;
function scrollBar(w, h) {
  const span = tlSpan();
  const v = shownView();
  const full = Math.max(1, span.end - span.start);
  let x0 = ((v.start - span.start) / full) * w;
  let x1 = ((v.end - span.start) / full) * w;
  if (x1 - x0 < 16) { // a thumb that can still be caught
    const mid = (x0 + x1) / 2;
    x0 = Math.max(0, Math.min(w - 16, mid - 8));
    x1 = x0 + 16;
  }
  return { y: h - SCROLLBAR_H - 2, h: SCROLLBAR_H, x0, x1 };
}
/** Whether a pointer event is on the scroll bar, with a few pixels' slack above it. */
function onScrollBar(e) {
  if (!tlView || !tlScene) return false;
  const c = $('tlCanvas');
  return e.offsetY >= scrollBar(c.clientWidth, c.clientHeight).y - 4;
}
/** Show `view` (AddOnLogic.clampView), re-gather the waveforms for it and save it. */
function setTimelineView(view) {
  tlView = AddOnLogic.clampView(view, tlSpan(), TL_MIN_VIEW);
  scheduleTimelinePaint();
  scheduleTimeline();
  saveTimelineView();
}
// The view is saved in the session's storage (AddOnLogic.saveTimelineView), so it comes back
// when the session is opened again. A gesture changes it many times a second; only where it
// settles is written.
const TL_SAVE_MS = 500;
let tlSaveTimer = 0;
function saveTimelineView() {
  clearTimeout(tlSaveTimer);
  const s = session;
  tlSaveTimer = setTimeout(() => {
    if (s === session && tlScene?.s === s) AddOnLogic.saveTimelineView(s, tlView).catch(report);
  }, TL_SAVE_MS);
}
// While playing, a zoomed view pages on as the playhead passes its end.
function followPlayhead() {
  const tick = tlScene.s.transport.tick;
  const from = tlFollowFrom;
  tlFollowFrom = tick;
  if (!tlView || tlDrag || tlScene.s.transport.playing.value !== true || !Number.isFinite(tick)) return;
  const next = AddOnLogic.followView(tlView, tlSpan(), from, tick, TL_MIN_VIEW);
  if (next === tlView) return;
  tlView = next;
  scheduleTimeline();
  saveTimelineView();
}

$('tlCanvas').addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || !tlScene || tlScene.s !== session) return;
  e.preventDefault();
  $('tlCanvas').setPointerCapture(e.pointerId);
  if (onScrollBar(e)) {
    // Drag the thumb; a press beside it centres the thumb there first.
    const c = $('tlCanvas');
    const bar = scrollBar(c.clientWidth, c.clientHeight);
    const span = tlSpan();
    const perPx = (span.end - span.start) / Math.max(1, c.clientWidth);
    const v = shownView();
    const len = v.end - v.start;
    const grab = e.offsetX >= bar.x0 && e.offsetX <= bar.x1 ? span.start + e.offsetX * perPx - v.start : len / 2;
    tlDrag = { bar: true, grab, perPx, len };
    const from = span.start + e.offsetX * perPx - grab;
    setTimelineView({ start: from, end: from + len });
    return;
  }
  const snap = onRuler(e);
  const tick = tickAtEvent(e, snap);
  tlDrag = { from: tick, to: tick, x: e.clientX, moved: false, snap };
  scheduleTimelinePaint();
});
$('tlCanvas').addEventListener('pointermove', (e) => {
  if (!tlDrag) {
    $('tlCanvas').style.cursor = onScrollBar(e) || onRuler(e) ? 'default' : '';
    return;
  }
  if (tlDrag.bar) {
    const start = tlScene.start + e.offsetX * tlDrag.perPx - tlDrag.grab;
    setTimelineView({ start, end: start + tlDrag.len });
    return;
  }
  if (Math.abs(e.clientX - tlDrag.x) >= CLICK_PX) tlDrag.moved = true;
  tlDrag.to = tlDrag.moved ? tickAtEvent(e, tlDrag.snap) : tlDrag.from;
  scheduleTimelinePaint();
});
const endDrag = (commit) => (e) => {
  const drag = tlDrag;
  if (!drag) return;
  tlDrag = null;
  scheduleTimelinePaint();
  if (drag.bar) return;
  if (!commit || !session || tlScene?.s !== session) return;
  const to = drag.moved ? tickAtEvent(e, drag.snap) : drag.from;
  AddOnLogic.locateRange(session, drag.from, to).catch(report);
};
$('tlCanvas').addEventListener('pointerup', endDrag(true));
$('tlCanvas').addEventListener('pointercancel', endDrag(false));
// Double-click the scroll bar to show the whole session again.
$('tlCanvas').addEventListener('dblclick', (e) => {
  if (onScrollBar(e)) setTimelineView(null);
});

// Zoom: pinch on a trackpad, or Cmd/Ctrl with the wheel, about the tick under the pointer.
// Scroll: the wheel either way (Shift turns a mouse wheel sideways), only while zoomed.
const zoomAt = (clientX, factor) => {
  const r = $('tlCanvas').getBoundingClientRect();
  const v = shownView();
  const anchor = v.start + (Math.min(r.width, Math.max(0, clientX - r.left)) / Math.max(1, r.width)) * (v.end - v.start);
  setTimelineView(AddOnLogic.zoomView(tlView, tlSpan(), anchor, factor, TL_MIN_VIEW));
};
$('tlCanvas').addEventListener('wheel', (e) => {
  if (!tlScene || tlScene.s !== session || tlDrag) return;
  const r = $('tlCanvas').getBoundingClientRect();
  const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? r.width : 1;
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault();
    if (pinching) return; // the gesture events are zooming already
    const d = Math.max(-60, Math.min(60, e.deltaY * unit));
    zoomAt(e.clientX, Math.exp(d * 0.01));
    return;
  }
  if (!tlView) return;
  e.preventDefault();
  const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit;
  const v = shownView();
  setTimelineView(AddOnLogic.scrollView(tlView, tlSpan(), (d / Math.max(1, r.width)) * (v.end - v.start), TL_MIN_VIEW));
}, { passive: false });
// Cmd+] zooms in and Cmd+[ out (Ctrl off the Mac), as LUNA's own Zoom In and Zoom Out keys do,
// a step of two, about the playhead when it is in view, else the middle of the view. Claimed
// with preventDefault, so LUNA does not also act.
document.addEventListener('keydown', (e) => {
  const factor = { BracketRight: 0.5, BracketLeft: 2 }[e.code];
  if (!factor || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
  if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
  if (!tlScene || tlScene.s !== session || $('timeline').hidden || tlDrag) return;
  e.preventDefault();
  const v = shownView();
  const tick = session.transport.tick;
  const anchor = Number.isFinite(tick) && tick >= v.start && tick <= v.end ? tick : (v.start + v.end) / 2;
  setTimelineView(AddOnLogic.zoomView(tlView, tlSpan(), anchor, factor, TL_MIN_VIEW));
});
// WebKit (LUNA's page) reports a trackpad pinch as gesture events rather than Ctrl+wheel.
let pinchScale = 1;
let pinching = false;
$('tlCanvas').addEventListener('gesturestart', (e) => {
  e.preventDefault();
  pinchScale = 1;
  pinching = true;
});
$('tlCanvas').addEventListener('gesturechange', (e) => {
  e.preventDefault();
  if (!tlScene || tlScene.s !== session || !(e.scale > 0)) return;
  zoomAt(e.clientX, pinchScale / e.scale);
  pinchScale = e.scale;
});
$('tlCanvas').addEventListener('gestureend', (e) => {
  e.preventDefault();
  pinching = false;
});

// Resize: drag the grip on the timeline's top edge (up grows it), arrow keys step it,
// double-click resets. The mixer keeps at least MIN_MIXER_PX. The height is a per-viewer
// convenience kept in localStorage, which can be missing or throw, so it is optional.
const TL_DEFAULT_PX = 168;
const TL_MIN_PX = 60;
const TL_FADER_MIN_PX = 150; // below this the fader under the timeline head becomes a knob beside it
const MIN_MIXER_PX = 120;
const TL_KEY = 'studiolo.timelineHeight';
const clampTimeline = (px) => {
  const max = window.innerHeight - document.querySelector('header').offsetHeight - MIN_MIXER_PX - 24;
  return Math.round(Math.max(TL_MIN_PX, Math.min(Math.max(TL_MIN_PX, max), px)));
};
let tlHeight = TL_DEFAULT_PX; // what is shown
let tlWanted = TL_DEFAULT_PX; // what the viewer chose; a small window only shows less of it
function setTimelineHeight(px) {
  tlHeight = clampTimeline(px);
  $('timeline').style.setProperty('--tl-h', `${tlHeight}px`);
  $('timeline').classList.toggle('compact', tlHeight < TL_FADER_MIN_PX);
  $('tlGrip').setAttribute('aria-valuenow', String(tlHeight));
}
function chooseTimelineHeight(px, save = true) {
  setTimelineHeight(px);
  tlWanted = tlHeight;
  if (!save) return;
  try {
    localStorage.setItem(TL_KEY, String(tlHeight));
  } catch {}
}
try {
  const saved = Number(localStorage.getItem(TL_KEY));
  if (saved > 0) chooseTimelineHeight(saved, false);
} catch {}
let gripFrom = null; // { y, height } while the grip is dragged
$('tlGrip').addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  e.preventDefault();
  $('tlGrip').setPointerCapture(e.pointerId);
  $('tlGrip').classList.add('dragging');
  document.body.classList.add('tl-resizing');
  gripFrom = { y: e.clientY, height: tlHeight };
});
$('tlGrip').addEventListener('pointermove', (e) => {
  if (gripFrom) chooseTimelineHeight(gripFrom.height + gripFrom.y - e.clientY, false);
});
const endGrip = () => {
  if (!gripFrom) return;
  gripFrom = null;
  $('tlGrip').classList.remove('dragging');
  document.body.classList.remove('tl-resizing');
  chooseTimelineHeight(tlHeight);
};
$('tlGrip').addEventListener('pointerup', endGrip);
$('tlGrip').addEventListener('pointercancel', endGrip);
$('tlGrip').addEventListener('lostpointercapture', endGrip);
$('tlGrip').ondblclick = () => chooseTimelineHeight(TL_DEFAULT_PX);
$('tlGrip').onkeydown = (e) => {
  const step = { ArrowUp: 16, ArrowDown: -16 }[e.key];
  if (step === undefined) return;
  e.preventDefault();
  chooseTimelineHeight(tlHeight + step);
};
// A smaller window must still leave the mixer its share; a larger one gives the height back.
window.addEventListener('resize', () => setTimelineHeight(tlWanted));

// A new width changes how many pairs a pixel covers, so re-gather rather than only repaint.
new ResizeObserver(() => scheduleTimeline()).observe($('tlCanvas'));

// ------------------------------------------------------------------ cassette

// The cassette shows the bound session: its name on the label, or an empty bay asking for
// one. While a session is opened or created, swapTape animates instead and painting waits.
let shownSession;  // the session the cassette shows once bound and ready
let tapeBusy = false;
let binding = Promise.resolve(); // the latest bindSession, so a swap can wait for it

function paintCassette() {
  if (tapeBusy) return;
  const s = shownSession;
  $('sessionBtn').classList.toggle('empty', !s);
  $('sessionName').textContent = s ? s.name.value ?? s.uid : '';
  $('sessionBtn').title = s ? `${$('sessionName').textContent}: open or create a session` : 'Open or create a session';
}

const TAPE_OUT = 'translateY(-115%)'; // above the door, out of sight
const TAPE_PENDING = 'translateY(-42%)'; // half in, while LUNA works
const moveTape = (from, to, ms, easing) => {
  const quick = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return $('sessionBtn').querySelector('.shell')
    .animate([{ transform: from }, { transform: to }], { duration: quick ? 0 : ms, easing, fill: 'forwards' }).finished;
};

/**
 * Run `action` (open or create a session) as a tape change: once its commands are sent, the
 * current tape ejects and a new one labelled `name` slides half in, its hubs turning while LUNA
 * works. It seats once the new session is bound, or ejects again if the action fails.
 */
async function swapTape(name, action) {
  const btn = $('sessionBtn');
  tapeBusy = true;
  const pending = action();
  pending.catch(() => {}); // handled below, after the animation
  try {
    if (!btn.classList.contains('empty')) await moveTape('none', TAPE_OUT, 420, 'cubic-bezier(.5,0,.9,.4)');
    btn.classList.remove('empty');
    btn.classList.add('loading');
    $('sessionName').textContent = name;
    await moveTape(TAPE_OUT, TAPE_PENDING, 520, 'cubic-bezier(.2,.7,.3,1)');
    let opened;
    try {
      opened = await pending;
      await untilBound(opened);
    } catch (e) {
      await moveTape(TAPE_PENDING, TAPE_OUT, 320, 'ease-in');
      throw e;
    }
    await moveTape(TAPE_PENDING, 'translateY(2px)', 200, 'ease-in');
    await moveTape('translateY(2px)', 'none', 90, 'ease-out');
  } finally {
    btn.classList.remove('loading');
    tapeBusy = false;
    paintCassette();
    btn.querySelector('.shell').getAnimations().forEach((a) => a.cancel());
  }
}

// Resolves once bindSession has bound and readied `target`, or after 10 s regardless.
async function untilBound(target) {
  const until = Date.now() + 10000;
  while (Date.now() < until) {
    await binding;
    if (shownSession && shownSession.uid === target?.uid) return;
    await new Promise((r) => setTimeout(r, 50));
  }
}

// ------------------------------------------------------------------ session

function rebind() {
  binding = bindSession().catch(report);
  return binding;
}

async function bindSession() {
  const next = luna.sessions.current();
  if (next && next === session && releases.length) return; // same session, already bound
  const gen = ++generation;
  release();
  // Drops any rebuild still waiting for the old session's drags.
  strips.dispose();
  strips = new Luna.Bindings();
  building = Promise.resolve();
  closePopups();
  qwerty?.releaseAll();
  session = next;
  paintQwerty();
  $('strips').replaceChildren();
  $('timeline').hidden = true;
  tlScene = undefined;
  tlTicket++;
  shownSession = undefined;
  pendingZip = null; // another session's, or this one's before it was rebound
  paintDownload();
  if (!session) {
    paintCassette();
    $('addTrack').disabled = $('addInstrument').disabled = true;
    document.body.classList.add('nosession');
    say('no session open');
    return;
  }
  await session.ready();
  if (gen !== generation) return;
  $('addTrack').disabled = $('addInstrument').disabled = false;
  document.body.classList.remove('nosession');
  const s = session;
  shownSession = s;
  paintCassette();
  keep(s.name.onChange(paintCassette));
  say('');
  bindTransport(s);
  keep(s.context.lastSelectedTrack.onChange(paintFocus));
  keep(s.context.lastSelectedTrack.onChange(paintQwerty));
  keep(s.tracks.onChange(paintQwerty));
  paintQwerty();
  keep(s.tracks.onChange(() => void renderStrips()));
  keep(s.buses.onChange(() => void renderStrips()));
  await Promise.all([renderStrips(), bindTimeline(s)]);
}

// ------------------------------------------------------------------ QWERTY MIDI
//
// While an instrument track is selected, the computer keyboard plays it, as LUNA's own QWERTY
// MIDI does (Luna.QwertyMidi): A..; the white keys and W E T Y U O P the black ones, Z/X the
// octave and C/V the velocity, as in the QWERTY MIDI Add On. It is always active: it plays the
// selected instrument track, else the one it last played, else the session's first, and keeps its
// keys from LUNA's shortcuts even with none. Octave and Velocity sit right of the transport under
// a QWERTY MIDI label, dimmed while there is no track to play. Space and keys with Cmd, Ctrl or
// Alt still reach LUNA.

let qwerty;
/** Id of the track QWERTY MIDI last played, so selecting an audio track keeps it. */
let qwertyLastId;

/** The track the keys play now, or undefined (no session, or no instrument track in it). */
function qwertyTarget() {
  const track = qwerty ? AddOnLogic.qwertyTrack(session, qwertyLastId) : undefined;
  if (track) qwertyLastId = track.id;
  return track;
}

function paintQwerty() {
  const track = qwertyTarget();
  const playing = Boolean(track);
  $('qwertyGroup').title = playing
    ? `QWERTY MIDI is playing ${track.name.value ?? track.id}`
    : 'QWERTY MIDI: add an instrument track to play it from the computer keyboard';
  document.querySelectorAll('.qwertystep').forEach((el) => el.classList.toggle('idle', !playing));
  if (qwerty) {
    $('octave').textContent = String(qwerty.octave.value);
    $('velocity').textContent = String(qwerty.velocity.value);
  }
}

function startQwerty() {
  qwerty = new Luna.QwertyMidi(new Luna.SendMidi(luna));
  qwerty.octave.onChange(paintQwerty);
  qwerty.velocity.onChange(paintQwerty);
  const step = (s) => () => void AddOnLogic.applyQwertyStep(qwerty, s).catch(report);
  $('octUp').onclick = step({ octave: 1 });
  $('octDown').onclick = step({ octave: -1 });
  $('velUp').onclick = (e) => step({ velocity: e.shiftKey ? 1 : 8 })();
  $('velDown').onclick = (e) => step({ velocity: e.shiftKey ? -1 : -8 })();
  document.addEventListener('keydown', (e) => {
    if (!session || e.defaultPrevented) return;
    AddOnLogic.qwertyKeyDown(qwerty, e, session, qwertyTarget());
  });
  document.addEventListener('keyup', (e) => qwerty.handleKeyUp(e));
  // Losing focus swallows the keyups: release every held note rather than leave it hanging.
  window.addEventListener('blur', () => qwerty.releaseAll());
  document.addEventListener('visibilitychange', () => document.hidden && qwerty.releaseAll());
  window.addEventListener('pagehide', () => qwerty.releaseAll());
  paintQwerty();
}

// ------------------------------------------------------------------ audio drops
//
// Audio files dropped on the mixer each become a new track with the file from the session start;
// dropped on the timeline they go on its track where they were dropped, one after another.
// In LUNA files come by path (Luna.onPathDrop) and are imported from disk; in a browser, or
// when LUNA hands a drop to the page instead (fact 105), they come as Files and are uploaded.

/** Where a drop at window point x, y lands: 'timeline' (with its tick), 'mixer', or null. */
function dropZoneAt(x, y) {
  const el = document.elementFromPoint(x, y);
  if (!session || !el) return null;
  const tl = $('timeline');
  // Audio files drop onto the timeline only while it shows an audio track.
  const shown = AddOnLogic.timelineTrack(session, shownTrackId);
  if (!tl.hidden && el.closest('#timeline') && shown && AddOnLogic.isAudioTrack(shown)) {
    return { zone: 'timeline', tick: tlScene ? tickAtClientX(x) : 0 };
  }
  if (el.closest('main.panel')) return { zone: 'mixer' };
  return null;
}

/** Show where a drag would land: the zone lit, and on the timeline a line at the pointer. */
function showDropTarget(x, y) {
  const at = dropZoneAt(x, y);
  document.body.classList.toggle('drop-mixer', at?.zone === 'mixer');
  document.body.classList.toggle('drop-timeline', at?.zone === 'timeline');
  const line = $('tlDrop');
  line.hidden = at?.zone !== 'timeline';
  if (!line.hidden) {
    const r = $('tlCanvas').getBoundingClientRect();
    line.style.left = `${Math.min(r.right, Math.max(r.left, x))}px`;
    line.style.top = `${r.top}px`;
    line.style.height = `${r.height}px`;
  }
  return at;
}
function clearDropTarget() {
  document.body.classList.remove('drop-mixer', 'drop-timeline');
  $('tlDrop').hidden = true;
}

/**
 * Import dropped `items` ({ name, load: () => Promise<Luna.AudioSource> }) where `at` says.
 * Non-audio files are skipped and reported; each file's failure is reported and the rest
 * still go in.
 */
async function importDrop(items, at) {
  const s = session;
  if (!s || !at) return;
  const audio = items.filter((it) => AddOnLogic.isAudioFile(it.name));
  const skipped = items.length - audio.length;
  if (!audio.length) return say('Drop audio files (WAV, AIFF, FLAC, MP3, M4A or CAF).', true);
  const errors = [];
  if (at.zone === 'mixer') {
    for (const it of audio) {
      say(`importing ${AddOnLogic.fileName(it.name)}…`);
      try {
        const track = await AddOnLogic.addTrackWithAudio(luna, s, await it.load(), it.name);
        await flushStrips();
        document.querySelector(`.strip[data-id="${CSS.escape(track.id)}"]`)?.scrollIntoView({ inline: 'nearest', behavior: 'smooth' });
      } catch (err) {
        errors.push(`${AddOnLogic.fileName(it.name)}: ${errText(err)}`);
      }
    }
  } else {
    const track = AddOnLogic.timelineTrack(s, shownTrackId);
    if (!track || !AddOnLogic.isAudioTrack(track)) return;
    const sources = [];
    for (const it of audio) {
      say(`importing ${AddOnLogic.fileName(it.name)}…`);
      try {
        sources.push({ source: await it.load(), name: it.name });
      } catch (err) {
        errors.push(`${AddOnLogic.fileName(it.name)}: ${errText(err)}`);
      }
    }
    try {
      await AddOnLogic.placeAudio(s, track, sources, at.tick);
    } catch (err) {
      errors.push(errText(err));
    }
  }
  if (errors.length) say(errors.join(' · '), true);
  else if (skipped) say(`${skipped} file${skipped > 1 ? 's were' : ' was'} not audio and left out.`, true);
  else say('');
}

function startAudioDrops() {
  // LUNA's path route: the engine reads the files from disk; no bytes pass through the page.
  if (Luna.canDropPaths()) {
    Luna.onPathDrop({
      dragOver: ({ x, y }) => void showDropTarget(x, y),
      dragLeave: clearDropTarget,
      drop: ({ paths, x, y }) => {
        const at = dropZoneAt(x, y);
        clearDropTarget();
        const s = session;
        void importDrop(paths.map((path) => ({ name: path, load: () => s.importPath(path) })), at);
      },
    });
  }
  // The File route: a browser, or LUNA handing the drop to the page.
  const hasFiles = (e) => [...(e.dataTransfer?.types ?? [])].includes('Files');
  document.addEventListener('dragover', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    const at = showDropTarget(e.clientX, e.clientY);
    e.dataTransfer.dropEffect = at ? 'copy' : 'none';
  });
  document.addEventListener('dragleave', (e) => {
    if (!e.relatedTarget) clearDropTarget();
  });
  document.addEventListener('drop', (e) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    const at = dropZoneAt(e.clientX, e.clientY);
    clearDropTarget();
    const s = session;
    const files = [...e.dataTransfer.files];
    void importDrop(files.map((file) => ({ name: file.name, load: () => s.uploadFile({ bytes: file }) })), at);
  });
}

async function connect() {
  for (;;) {
    try {
      luna = await Luna.connect();
      break;
    } catch (e) {
      say(e instanceof Luna.NotRunning ? 'waiting for LUNA…' : e.message, !(e instanceof Luna.NotRunning));
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  // LUNA's undo, redo, play and record keys, for any key this page does not claim.
  Luna.bindShortcuts(luna, { onError: report });
  // Undo and redo are StudioLo's own (see AddOnLogic.undoShortcuts); in a browser they claim
  // the keys before bindShortcuts' fallback sees them.
  const undoKeys = AddOnLogic.undoShortcuts(luna, { onError: report });
  document.addEventListener('keydown', (e) => undoKeys.handle(e));
  document.addEventListener('keyup', (e) => undoKeys.handleKeyUp(e));
  // Select all, cut, copy, paste, clear and duplicate act on the track the timeline shows and the range
  // selected on it (see AddOnLogic.editShortcuts); paste goes where the timeline was clicked.
  const editKeys = AddOnLogic.editShortcuts(luna, {
    onError: report,
    track: () => (session && !$('timeline').hidden ? AddOnLogic.timelineTrack(session, shownTrackId) : null),
  });
  document.addEventListener('keydown', (e) => editKeys.handle(e));
  document.addEventListener('keyup', (e) => editKeys.handleKeyUp(e));
  startQwerty();
  startAudioDrops();
  $('downloadGroup').hidden = !AddOnLogic.canDownloadSession(luna);
  await luna.sessions.ready();
  luna.sessions.focused.onChange(() => void rebind());
  luna.sessions.items.onChange(() => void rebind());
  luna.status.onChange(() => {
    if (luna.status.value === 'disconnected') say('reconnecting…', true);
    else if (luna.status.value === 'connected') {
      // Held notes belonged to the old connection: forget them without sending note-offs.
      qwerty?.resetConnection();
      say('');
    }
  });
  await rebind();
}

connect().catch(report);
