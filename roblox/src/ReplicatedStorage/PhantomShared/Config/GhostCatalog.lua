--!strict
-- Initial roster names are design-approved. Detailed behavior/evidence signatures
-- will be ported from the game memo in dedicated, tested gameplay milestones.
local GhostCatalog = {
	Revenant = { Id = "Revenant", DisplayName = "The Revenant", Status = "Foundation" },
	Wraith = { Id = "Wraith", DisplayName = "The Wraith", Status = "Foundation" },
	Echo = { Id = "Echo", DisplayName = "The Echo", Status = "Foundation" },
}
return table.freeze(GhostCatalog)
