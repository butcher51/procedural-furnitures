import * as THREE from 'three';
import { createKit } from '../core/kit.js';
import { canvasPatternTexture } from '../core/materials.js';
import * as registry from '../furniture/registry.js';
import { createShowroom, rollKey } from './grid.js';
import { createHelp } from './help.js';
import { firstLightSource, worldLight } from './lighting.js';
import { attachKeys } from './keys.js';
import { ALL_COUNT, ALL_ENTRY, ALL_ID, createScene, pluralOf } from './mix.js';
import { screenshotName, stepIndex } from './nav.js';
import { canRoll, shortcutGroups } from '../core/item.js';
import { createPanel } from './panel.js';
import { attachPicking } from './picking.js';
import { createStage } from './scene.js';
import { createSheet } from './sheet.js';
import { attachToolbar, randomSeed } from './toolbar.js';
import { createToast } from './toast.js';
import { readState, writeState } from './url.js';
import { createView } from './view.js';
import { createWalk, walkSupported } from './walk.js';

const $ = (id) => document.getElementById(id);
const viewport = $('viewport');
const root = document.documentElement;
const PANEL_KEY = 'pf.panel.open';
const LOADER_DELAY = 150;
const LOADER_MIN = 300;
const ZOOM_DISTANCE = 3.2;

const types = registry.list();
const state = readState(location.search);
const validType = (id) => id === ALL_ID || registry.has(id);
const unknownType = validType(state.type) ? null : state.type;
if (unknownType) state.type = 'chair';
state.seed ||= randomSeed();

const toast = createToast({ root: $('toast'), live: $('live') });
const help = createHelp({ root: $('help') });
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let motionOverride = null;
const motion = () => state.animate && (motionOverride ?? !reducedMotion.matches);

let stage = null;
try {
  stage = createStage(viewport);
} catch {
  $('nogl').hidden = false;
  toast.announce('This needs WebGL. Try another browser.');
}

const loaderUi = (() => {
  const card = $('loader');
  const text = $('loader-text');
  const bar = $('loader-bar');
  const barWrap = $('loader-barwrap');
  let showTimer = 0;
  let hideTimer = 0;
  let shownAt = 0;
  let active = false;
  return {
    begin(label, withBar) {
      active = true;
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
      text.textContent = label;
      barWrap.hidden = !withBar;
      bar.style.width = '0';
      if (!card.hidden) return;
      showTimer = setTimeout(() => {
        if (!active) return;
        shownAt = performance.now();
        card.hidden = false;
      }, LOADER_DELAY);
    },
    progress(label, done, total) {
      text.textContent = label;
      bar.style.width = `${(done / total) * 100}%`;
    },
    end() {
      active = false;
      clearTimeout(showTimer);
      if (card.hidden) return;
      hideTimer = setTimeout(() => {
        if (!active) card.hidden = true;
      }, Math.max(0, LOADER_MIN - (performance.now() - shownAt)));
    },
  };
})();

const kit = createKit({ textureFactory: canvasPatternTexture });
let sceneCache = { key: '', scene: null };
const sceneOf = () => {
  const key = keyOf();
  if (sceneCache.key !== key) sceneCache = { key, scene: createScene(state.type, state.seed, types) };
  return sceneCache.scene;
};

const grid = stage
  ? createShowroom({
      scene: stage.scene,
      kit,
      decorate: (object) => stage.decorate(object),
      onProgress(done, total) {
        loaderUi.progress(`Generating ${sceneOf().plural}… ${done} / ${total}`, done, total);
      },
    })
  : null;
const solo = stage ? createShowroom({ scene: stage.scene, kit, decorate: (object) => stage.decorate(object), onProgress() {} }) : null;

let selected = -1;
let zoomed = false;
let turntableOff = false;
let gridKey = null;
let epoch = 0;
const room = () => (state.single ? solo : grid);
const keyOf = () => `${state.type}|${state.seed}`;
const rollsFor = (number) => state.rerolls.get(number) ?? {};
const currentItem = () => room()?.items[selected];
const currentDefinition = () => currentItem()?.definition ?? sceneOf().resolve(state.item ?? 1).definition;

const urlOf = () => writeState(state);
const replaceUrl = () => history.replaceState(null, '', urlOf());
const pushUrl = () => history.pushState(null, '', urlOf());

let sheet = null;

const panel = createPanel({
  root: $('panel'),
  onReroll: (groupId, delta) => reroll(groupId, delta),
  onReset() {
    const item = currentItem();
    if (item) applyRolls(item.number, {});
  },
  async onCopyLink() {
    try {
      await navigator.clipboard.writeText(location.href);
      return true;
    } catch {
      toast.show('Copy failed. Copy the link by hand', { duration: 8000, copyText: location.href });
      return false;
    }
  },
  onSolo: () => toggleSolo(),
  onHeadClick() {
    if (!sheet.isPhone) panel.setOpen(!panel.open);
  },
  onToggleOpen(open) {
    try {
      localStorage.setItem(PANEL_KEY, open ? '1' : '0');
    } catch {}
  },
});

try {
  if (localStorage.getItem(PANEL_KEY) === '0') panel.setOpen(false);
} catch {}

const sidePanel = window.matchMedia('(min-width: 640px)');
const SIDE_PANEL_INSET = 316;
function applySidePanelInset() {
  stage?.setInsetLeft(sidePanel.matches && !state.single ? SIDE_PANEL_INSET : 0);
}
sidePanel.addEventListener('change', applySidePanelInset);
window.addEventListener('resize', applySidePanelInset);

sheet = createSheet({
  panel: $('panel'),
  viewport,
  onChange({ detent, height }) {
    viewport.dataset.detent = detent;
    stage?.setInset(height);
  },
});

const stepper = $('stepper');
const spinHint = $('spin-hint');

function applyTurntable() {
  const on = Boolean(stage) && state.single && motion() && !turntableOff;
  stage?.setTurntable(on);
  spinHint.hidden = !(state.single && on);
}

function applyMotion() {
  root.classList.toggle('no-motion', !motion());
  stage?.setAnimateMoves(motion());
  grid?.setAnimate(motion());
  solo?.setAnimate(motion());
  toolbar.setAnimations(motion());
  applyTurntable();
}

function describeCanvas() {
  const item = currentItem();
  const definition = currentDefinition();
  if (!stage || !item) return;
  const scene = sceneOf();
  const label = state.single
    ? `${definition.label} ${item.number}, solo view`
    : `Grid of ${grid.items.length} ${scene.mixed ? 'mixed items' : scene.plural}, ${definition.label.toLowerCase()} ${item.number} selected`;
  stage.renderer.domElement.setAttribute('role', 'img');
  stage.renderer.domElement.setAttribute('aria-label', label);
  $('stepper-label').textContent = `${definition.label} ${item.number}`;
}

function applyTheme() {
  const evening = state.theme === 'evening';
  if (evening) root.dataset.theme = 'evening';
  else delete root.dataset.theme;
  toolbar.setTheme(evening);
  stage?.setTheme(state.theme);
  syncLight();
}

function syncLight() {
  const item = currentItem();
  const lit = item && item.object.visible && item.object.scale.x > 0.5;
  const source = lit ? firstLightSource(item.definition, item.params) : null;
  stage?.setLight(source ? worldLight(source, state.theme, item.object.position) : null);
}

function toggleTheme() {
  state.theme = state.theme === 'evening' ? 'day' : 'evening';
  applyTheme();
  replaceUrl();
}

function renderPanel(flash = false) {
  const item = currentItem();
  if (!item) return;
  $('panel').hidden = false;
  sheet.setVisible(true);
  panel.render({
    definition: currentDefinition(),
    number: item.number,
    params: item.params,
    rolls: rollsFor(item.number),
    single: state.single,
    flash,
  });
  describeCanvas();
  syncLight();
}

function select(index, { record = true } = {}) {
  selected = index;
  room().mark(index, !state.single);
  if (record) {
    state.item = room().items[index].number;
    replaceUrl();
  }
  renderPanel();
}

function reconcile(showroom) {
  let changed = 0;
  showroom.items.forEach((item, index) => {
    const rolls = rollsFor(item.number);
    if (rollKey(rolls) !== item.rollKey) {
      showroom.rebuild(index, rolls, { deferLayout: true });
      changed++;
    }
  });
  if (changed) {
    showroom.flushLayout?.();
    showroom.mark(selected, !state.single);
    stage.invalidate({ shadow: true });
  }
  return changed;
}

function applyRolls(number, rolls, flash = false) {
  if (Object.keys(rolls).length) state.rerolls.set(number, rolls);
  else state.rerolls.delete(number);
  room().rebuild(selected, rolls);
  room().mark(selected, !state.single);
  stage.invalidate({ shadow: true });
  replaceUrl();
  toolbar.setRollCount(state.rerolls.size);
  renderPanel(flash);
}

function reroll(groupId, delta) {
  const item = currentItem();
  if (!item || !stage) return;
  const definition = currentDefinition();
  const group = definition.groups.find((g) => g.id === groupId);
  if (!group || group.rerollable === false) return;
  if (delta > 0 && !canRoll(definition, groupId, item.params)) return;
  const rolls = { ...rollsFor(item.number) };
  const before = rolls[groupId] ?? 0;
  if (delta < 0 && before === 0) return;
  rolls[groupId] = Math.max(0, before + delta);
  if (rolls[groupId] === 0) delete rolls[groupId];
  applyRolls(item.number, rolls, true);
  toast.announce(`${group.label} ${delta < 0 ? 'stepped back' : 're-rolled'}, roll ${rolls[groupId] ?? 0}`);
}

function clearAllRolls() {
  if (!state.rerolls.size || !stage) return;
  state.rerolls = new Map();
  reconcile(room());
  replaceUrl();
  toolbar.setRollCount(0);
  renderPanel();
}

async function populateCurrent({ zoomToItem = false } = {}) {
  const run = epoch;
  const scene = sceneOf();
  const single = state.single;
  const total = scene.count;
  const plural = scene.plural;
  const options = (extra) => ({
    resolve: scene.resolve,
    mixed: scene.mixed && !single,
    gridSize: scene.gridSize,
    count: scene.count,
    spacing: scene.spacing,
    spacingZ: scene.spacingZ,
    rerolls: state.rerolls,
    animate: motion(),
    ...extra,
  });
  let ok;

  if (single) {
    state.item ??= 1;
    loaderUi.begin(`Generating ${scene.resolve(state.item).definition.label.toLowerCase()} ${state.item}…`, false);
    ok = await solo.populate(options({ single: true, item: state.item }));
  } else if (gridKey === keyOf() && grid.items.length) {
    reconcile(grid);
    ok = true;
  } else {
    gridKey = null;
    loaderUi.begin(`Generating ${plural}… 0 / ${total}`, true);
    toast.announce(`Generating ${plural}`);
    ok = await grid.populate(options({ single: false }));
    if (ok) {
      gridKey = keyOf();
      if (scene.mixed && run === epoch) {
        applySidePanelInset();
        stage.layout(stageLayout(scene, false));
      }
    }
  }
  if (!ok || run !== epoch) return;

  loaderUi.end();
  if (single && solo.items[0]) stage.frameObject(solo.items[0].object, { elevation: solo.items[0].definition.view?.soloElevation });
  stage.invalidate({ shadow: true });
  const showroom = room();
  const count = showroom.items.length;
  const requested = !single && state.item && state.item <= count ? state.item - 1 : -1;
  select(single ? 0 : requested >= 0 ? requested : Math.floor(count / 2), { record: false });
  if (zoomToItem && !single) focusSelected();
  if (!single) toast.announce(`Generated ${count} ${plural}`);
  replaceUrl();
  toolbar.setRollCount(state.rerolls.size);
  root.dataset.ready = state.seed;
}

function focusSelected() {
  const item = grid.items[selected];
  if (!item) return;
  zoomed = true;
  stage.focus(new THREE.Vector3(item.center.x, 0, item.center.z), ZOOM_DISTANCE * Math.max(item.markerRadius / 0.65, 0.9));
}

async function generate({ zoomToItem = false } = {}) {
  epoch++;
  delete root.dataset.ready;
  const scene = sceneOf();
  toolbar.setType(state.type);
  toolbar.setSeed(state.seed);
  if (state.item && state.item > scene.count && !state.single) state.item = null;
  if (!stage) {
    replaceUrl();
    return;
  }
  grid.cancel();
  solo.cancel();
  selected = -1;
  stage.setLight(null);
  zoomed = false;
  turntableOff = false;
  $('panel').hidden = true;
  sheet.setVisible(false);
  stepper.hidden = !state.single;
  applySidePanelInset();
  stage.layout(stageLayout(scene, state.single));
  if (state.single) {
    grid.setVisible(false);
    grid.mark(-1, false);
    if (gridKey !== keyOf()) {
      grid.clear();
      gridKey = null;
    }
  } else {
    solo.clear();
    grid.setVisible(true);
  }
  applyTurntable();
  await populateCurrent({ zoomToItem });
}

function switchType(id) {
  if (id === state.type || !validType(id)) return;
  state.type = id;
  state.item = null;
  state.rerolls = new Map();
  pushUrl();
  generate();
}

function setSeed(seed) {
  state.seed = seed;
  state.item = null;
  state.rerolls = new Map();
  pushUrl();
  generate();
}

function toggleSolo() {
  const item = currentItem();
  if (!item || !stage) return;
  state.item = item.number;
  state.single = !state.single;
  pushUrl();
  generate({ zoomToItem: !state.single });
}

function stepSolo(delta) {
  const total = Math.max(sceneOf().count, state.item ?? 1);
  state.item = ((((state.item ?? 1) - 1 + delta) % total) + total) % total + 1;
  epoch++;
  solo.cancel();
  delete root.dataset.ready;
  replaceUrl();
  populateCurrent();
}

function step(key) {
  if (!stage) return;
  if (state.single) {
    if (key === 'ArrowLeft') stepSolo(-1);
    else if (key === 'ArrowRight') stepSolo(1);
    return;
  }
  if (selected < 0) return;
  const scene = sceneOf();
  const vertical = key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0;
  const next = scene.mixed && vertical
    ? grid.neighbor(selected, vertical)
    : stepIndex(selected, key, { count: grid.items.length, gridSize: scene.gridSize });
  if (next === selected) return;
  select(next);
  if (zoomed) focusSelected();
}

function toggleTurntable() {
  if (!state.single || !motion()) return;
  turntableOff = stage.turntable;
  applyTurntable();
}

function toggleAnimations() {
  if (motion()) state.animate = false;
  else {
    state.animate = true;
    motionOverride = true;
  }
  applyMotion();
  replaceUrl();
}

function escape() {
  if (help.close()) return;
  if (toolbar.closeMenu()) return;
  if (walk?.exit()) return;
  if (sheet.collapse()) return;
  if (state.single) {
    toggleSolo();
    return;
  }
  if (zoomed) resetCamera();
}

function stageLayout(scene, single) {
  if (single) return { sideX: 0, sideZ: 0, divisions: 1, scale: scene.spacing / 1.7, single: true };
  if (scene.mixed) {
    const { width, depth } = grid.extent;
    const side = width || depth ? Math.max(width, depth) : Math.sqrt(ALL_COUNT) * scene.spacing * 0.6;
    const divisions = Math.ceil((side + 1) / 0.5);
    return { sideX: side, sideZ: side, floorX: divisions * 0.5, floorZ: divisions * 0.5, divisions, scale: 1, single: false, fit: 1.12 };
  }
  return {
    sideX: (scene.gridSize - 1) * scene.spacing,
    sideZ: (scene.gridSize - 1) * scene.spacingZ,
    floorX: scene.gridSize * scene.spacing,
    floorZ: scene.gridSize * scene.spacingZ,
    divisions: scene.gridSize * 4,
    scale: scene.spacing / 1.7,
    single: false,
  };
}

function resetCamera() {
  zoomed = false;
  stage?.resetCamera();
}

const toolbar = attachToolbar({
  seedInput: $('seed'),
  regenButton: $('regen'),
  chipGroup: $('chips'),
  moreButton: $('more'),
  menu: $('menu'),
  types: [ALL_ENTRY, ...types],
  onSeed: setSeed,
  onType: switchType,
  onHelp: () => help.open(),
  onClearRolls: clearAllRolls,
  onToggleAnimations: toggleAnimations,
  onToggleTheme: toggleTheme,
});

const view = createView({
  stage: stage ?? { resetCamera() {}, renderNow() {}, invalidate() {}, renderer: { domElement: document.createElement('canvas') } },
  viewport,
  root: $('viewctl'),
  toast,
  setOverlays(visible) {
    grid?.setOverlays(visible);
    solo?.setOverlays(visible);
  },
  getFileName() {
    const item = currentItem();
    return screenshotName({
      type: state.type,
      seed: state.seed,
      item: item?.number ?? state.item ?? 1,
      single: state.single,
      rerolls: state.rerolls,
    });
  },
  onReset: () => (zoomed = false),
});

const walkButton = $('walk');
const walk = stage && walkSupported()
  ? createWalk({
      stage,
      hint: $('walk-hint'),
      onChange(active) {
        viewport.dataset.walk = String(active);
        walkButton.setAttribute('aria-pressed', String(active));
        toast.announce(active ? 'Walk mode on' : 'Walk mode off');
      },
    })
  : null;
walkButton.hidden = !walk;
walkButton.addEventListener('click', () => walk?.toggle());

stepper.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;
  if (button.dataset.step) stepSolo(Number(button.dataset.step));
  else if (button.dataset.stepper === 'grid') toggleSolo();
});

attachKeys({
  help: () => help.toggle(),
  dialogOpen: () => help.isOpen,
  walking: () => Boolean(walk?.active),
  type: (digit, shifted) => {
    if (digit === 0) return shifted ? undefined : switchType(ALL_ID);
    const type = types[(shifted ? 9 : 0) + digit - 1];
    return type && switchType(type.id);
  },
  step,
  regenerate: () => setSeed(randomSeed()),
  shortcut(letter, delta) {
    const groupId = shortcutGroups(currentDefinition())[letter];
    if (groupId) reroll(groupId, delta);
  },
  solo: toggleSolo,
  turntable: toggleTurntable,
  theme: toggleTheme,
  escape,
  resetCamera: view.reset,
  fullscreen: view.fullscreen,
  screenshot: view.screenshot,
  focusSeed: () => toolbar.focusSeed(),
});

window.addEventListener('popstate', () => {
  const next = readState(location.search);
  if (!validType(next.type)) next.type = 'chair';
  next.seed ||= state.seed;
  const rebuildAll = next.type !== state.type || next.seed !== state.seed;
  const viewChanged = next.single !== state.single;
  const itemChanged = next.item !== state.item;
  Object.assign(state, next);
  applyMotion();
  applyTheme();
  if (!stage) {
    generate();
    return;
  }
  if (rebuildAll) generate();
  else if (viewChanged) generate({ zoomToItem: !state.single });
  else if (state.single && itemChanged) populateCurrent();
  else {
    reconcile(room());
    const count = room().items.length;
    if (!state.single && state.item && state.item <= count) select(state.item - 1, { record: false });
    else renderPanel();
    toolbar.setRollCount(state.rerolls.size);
    replaceUrl();
  }
});

if (stage) {
  attachPicking({
    renderer: stage.renderer,
    camera: stage.camera,
    getObjects: () => (state.single || !grid || walk?.active ? [] : grid.items.filter((item) => item.object.visible).map((item) => item.object)),
    onSelect: (index) => select(index),
    onZoom(index) {
      select(index);
      focusSelected();
    },
    onFloor: () => walk?.active || resetCamera(),
  });

  stage.controls.addEventListener('start', () => {
    turntableOff = true;
    applyTurntable();
  });

  let wasGrowing = false;
  stage.renderer.setAnimationLoop((now) => {
    const growing = grid.tick(now);
    const growingSolo = solo.tick(now);
    const anyGrowing = growing || growingSolo;
    if (wasGrowing && !anyGrowing) syncLight();
    wasGrowing = anyGrowing;
    if (walk?.tick(now)) stage.invalidate();
    stage.frame(now, anyGrowing);
  });
}

if (unknownType) toast.show(`Unknown type "${unknownType}", showing ${pluralOf(registry.get('chair'))}`);
reducedMotion.addEventListener('change', applyMotion);
applyMotion();
applyTheme();
replaceUrl();
generate();
