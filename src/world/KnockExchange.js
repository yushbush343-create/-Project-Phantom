// A real patrol call opens a finite response window. This timeline owns no
// ghost, door, or scanner state and cannot award evidence itself.
export const KNOCK_PATTERN = Object.freeze([0,.19,.62]);
const REPLY_OPENS = .86;
const REPLY_CLOSES = 5.4;
const BETWEEN_CALLS = 9;
const SLOW_PATTERN = Object.freeze([0,.43,1.02]);

export class KnockExchange {
  constructor() { this.reset(); }

  reset() {
    this.age = null;
    this.cooldown = 0;
    this.pulse = 0;
    this.replied = false;
    this.pattern = KNOCK_PATTERN;
    this.replyOpens = REPLY_OPENS;
  }

  call(strike) {
    if (this.replied || this.cooldown > 0 || this.age !== null) return false;
    this.age = 0;
    this.cooldown = BETWEEN_CALLS;
    this.pulse = 1;
    this.pattern = KNOCK_PATTERN;
    this.replyOpens = REPLY_OPENS;
    strike(0);
    return true;
  }

  step(dt, allowed, strike) {
    this.cooldown = Math.max(0,this.cooldown-dt);
    if (this.age === null) return;
    if (!allowed) { this.age = null; return; }
    this.age += dt;
    while (this.pulse < this.pattern.length && this.age >= this.pattern[this.pulse]) strike(this.pulse++);
    if (this.age > REPLY_CLOSES) this.age = null;
  }

  canSlow() { return this.age !== null && this.age < REPLY_OPENS && this.pattern === KNOCK_PATTERN; }
  slow(strike) {
    if(!this.canSlow())return false;
    this.age=0;this.pulse=1;this.pattern=SLOW_PATTERN;this.replyOpens=1.25;
    strike(0);
    return true;
  }
  canReply() { return this.age !== null && this.age >= this.replyOpens && !this.replied; }

  reply(confirmPhysicalTrace) {
    if (!this.canReply() || !confirmPhysicalTrace()) return false;
    this.replied = true;
    this.age = null;
    return true;
  }
}
