export const BASE_INVENTORY_SLOTS = 4;
export const BACKPACK_INVENTORY_SLOTS = 8;

export class Inventory {
  constructor({ backpack = false, baseCapacity = BASE_INVENTORY_SLOTS } = {}) {
    this.baseCapacity = baseCapacity === 5 ? 5 : BASE_INVENTORY_SLOTS;
    this.backpack = Boolean(backpack);
    this.slots = Array(this.capacity).fill(null);
    this.selectedSlot = -1;
  }

  get capacity() {
    return this.backpack ? BACKPACK_INVENTORY_SLOTS : this.baseCapacity;
  }

  get count() {
    return this.slots.filter(Boolean).length;
  }

  get activeItem() {
    return this.slots[this.selectedSlot] ?? null;
  }

  add(itemId) {
    if (typeof itemId !== 'string' || !itemId.trim()) return { ok: false, reason: 'invalid' };
    if (this.slots.includes(itemId)) return { ok: false, reason: 'duplicate' };
    const slot = this.slots.indexOf(null);
    if (slot < 0) return { ok: false, reason: 'full' };
    this.slots[slot] = itemId;
    if (this.selectedSlot < 0) this.selectedSlot = slot;
    return { ok: true, slot, itemId };
  }

  select(slot) {
    if (!Number.isInteger(slot) || slot < 0 || slot >= this.capacity || !this.slots[slot]) return false;
    this.selectedSlot = slot;
    return true;
  }

  drop(slot = this.selectedSlot) {
    if (!Number.isInteger(slot) || slot < 0 || slot >= this.capacity || !this.slots[slot]) return null;
    const itemId = this.slots[slot];
    this.slots[slot] = null;
    if (slot === this.selectedSlot) {
      this.selectedSlot = this.slots.findIndex(Boolean);
    }
    return itemId;
  }

  setBackpack(enabled) {
    const next = Boolean(enabled);
    if (next === this.backpack) return true;
    if (!next && this.slots.slice(this.baseCapacity).some(Boolean)) return false;
    this.backpack = next;
    if (next) this.slots.push(...Array(BACKPACK_INVENTORY_SLOTS - this.baseCapacity).fill(null));
    else this.slots.length = this.baseCapacity;
    if (this.selectedSlot >= this.capacity || !this.slots[this.selectedSlot]) this.selectedSlot = this.slots.findIndex(Boolean);
    return true;
  }

  reset(baseCapacity = this.baseCapacity) {
    this.baseCapacity = baseCapacity === 5 ? 5 : BASE_INVENTORY_SLOTS;
    this.backpack = false;
    this.slots = Array(this.baseCapacity).fill(null);
    this.selectedSlot = -1;
  }
}
