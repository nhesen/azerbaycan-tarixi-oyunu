// commander.js and battle.js are the unmodified M0 classic scripts.
// Keep combat, visibility, succession and the game clock in those rules.
const STEP = .02;
const MAX_FRAME = .2;
const GROUPS = ['all', 'foot', 'horse', 'archer'];
const axis = value => Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0;

export class CampaignBattle {
  #remainder = 0;
  #pulse = null;
  #lowered = false;

  constructor({scenario = 'classic', bendVariant = 'road'} = {}) {
    this.s = Battle.create({bots: true, adaptive: true, scenario, bendVariant});
  }

  order(group, cmd) {
    if (!Number.isInteger(group) || group < 1 || group > GROUPS.length) return false;
    return Battle.order(this.s, cmd, GROUPS[group - 1]);
  }

  swap() {
    if (!Battle.swap(this.s)) return false;
    // Battle.swap lowers both bows but honors a previously accepted release.
    this.#pulse = null;
    this.#lowered = false;
    return true;
  }

  cancel() {
    this.#pulse = null;
    this.#lowered = false;
    Battle.cancel(this.s);
  }

  release(aim) {
    this.#lowered = false;
    if (Battle.acceptRelease(this.s, aim)) {
      this.#pulse = null;
      return true;
    }
    // A short tap may still be waiting for its first simulation tick.
    if (this.#pulse && Number.isFinite(aim)) this.#pulse.aim = aim;
    return false;
  }

  update(dt, input = {}) {
    const s = this.s;
    if (s.result || s.paused || !Number.isFinite(dt) || dt <= 0) return s;
    const speed = input.sprint === false ? .75 : 1;
    const x = axis(input.x), y = axis(input.y);
    const scale = speed / Math.max(1, Math.hypot(x, y));
    const frame = {
      dx: x * scale, dy: y * scale, aim: input.aim,
      attack: !!input.attack, block: !!input.block,
    };
    if (!frame.attack) this.#lowered = false;
    if (frame.block) {
      this.#pulse = null;
      const u = s.units.find(v => v.id === s.selected);
      if (frame.attack && u?.n === 5 && u.ammo) this.#lowered = true;
    }
    if (this.#lowered) frame.attack = false;
    if (frame.attack && !frame.block) this.#pulse = {id: s.selected, aim: frame.aim};

    this.#remainder += Math.min(MAX_FRAME, dt);
    while (this.#remainder + 1e-10 >= STEP && !s.result) {
      this.#remainder = Math.max(0, this.#remainder - STEP);
      const owner = s.selected;
      const tap = this.#pulse?.id === owner && !frame.attack;
      const action = tap ? {...frame, attack: true, aim: this.#pulse.aim} : frame;
      this.#pulse = null;
      Battle.step(s, STEP, action);
      if (s.selected !== owner) {
        // An automatic handoff cannot carry input to the successor.
        frame.dx = frame.dy = 0;
        frame.aim = undefined;
        frame.attack = frame.block = this.#lowered = false;
      }
    }
    return s;
  }

  target(aim) {
    const s = this.s;
    const u = s.units.find(v => v.id === s.selected && v.hp > 0);
    if (!u) return null;
    const angle = Number.isFinite(aim) ? aim : u.dir;
    const range = Math.min(Battle.sightRadius, Battle.arrowRange(u.draw));
    const dx = range * Math.cos(angle), dy = range * Math.sin(angle);
    const end = {x: u.x + dx, y: u.y + dy};
    // Only preview the visible segment. Actual projectiles still hit unseen bodies.
    const visible = Battle.sight(s);
    const units = s.units.filter(v => visible.has(v.id));
    const {t, target} = Battle.firstHit({units}, u, end, u.id, .045);
    if (t > 1) return {kind: 'clear', ...end};
    const point = {x: u.x + t * dx, y: u.y + t * dy};
    if (!target) return {kind: 'wall', ...point};
    return {kind: target.side === u.side ? 'ally' : 'enemy', ...point, id: target.id};
  }
}
