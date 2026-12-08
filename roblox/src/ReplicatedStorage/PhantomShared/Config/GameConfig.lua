--!strict
-- Shared constants only. Server systems remain authoritative.
local GameConfig = {
	GameName = "Project Phantom",
	Version = "0.1.0",
	StartingGhostIds = { "Revenant", "Wraith", "Echo" },
	Inventory = {
		BaseSlots = 4,
		BackpackSlots = 8,
	},
	Network = {
		RequestRatePerSecond = 8,
		RequestBurst = 12,
	},
}
return table.freeze(GameConfig)
