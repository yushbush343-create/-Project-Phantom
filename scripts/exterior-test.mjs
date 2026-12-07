{
  "name": "project-phantom",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite --host 0.0.0.0",
    "build": "vite build",
    "test:progression": "node scripts/progression-test.mjs",
    "preview": "vite preview --host 0.0.0.0",
    "test:evidence": "node scripts/evidence-activity-test.mjs",
    "test:inventory": "node scripts/inventory-test.mjs",
    "test:equipment-station": "node scripts/equipment-station-test.mjs"
  },
  "dependencies": {
    "three": "^0.180.0"
  },
  "devDependencies": {
    "vite": "^7.1.7"
  }
}