-- Blackthorn House acceptance checks. Run in Studio Edit mode after building the environment.
local house = workspace:FindFirstChild("BlackthornHouse")
assert(house and house:IsA("Model"), "BlackthornHouse model missing")
assert(house:GetAttribute("RoomCount") == 6, "Expected six readable house areas")

local promptCount, doorCount, gableCount, fasciaCount = 0, 0, 0, 0
for _, item in ipairs(house:GetDescendants()) do
	if item:IsA("ProximityPrompt") then
		promptCount += 1
		assert(item.MaxActivationDistance >= 10, "Prompt range below mobile-friendly target")
		assert(item.RequiresLineOfSight == false, "Prompt line-of-sight should not block touch interaction")
		if item.Name == "DoorPrompt" then doorCount += 1 end
	end
	if item:IsA("WedgePart") and item.Name:find("Gable") then gableCount += 1 end
end
for _, item in ipairs(house.Architecture:GetChildren()) do
	if item.Name == "Fascia" then fasciaCount += 1 end
end

assert(promptCount == 7, "Expected five doors, one hiding prompt, and one flashlight pickup")
assert(doorCount == 5, "Expected five interactive doors")
assert(gableCount == 4, "Expected sealed front and rear gable ends")
assert(fasciaCount == 2, "Expected two aligned roof eave fascia boards")
assert(house.Interactive.HidingCloset.ClosetPromptAnchor.HidePrompt, "Hiding prompt missing")
assert(house.Interactive.EquipmentCrate.FlashlightPickup.FlashlightPrompt, "Flashlight pickup prompt missing")
assert(house.Yard.OutdoorSpawn:IsA("SpawnLocation"), "Outdoor spawn missing")
assert(house.Yard.GrassGround.CanCollide, "Authored ground must support character collision")
assert(workspace.Baseplate.Transparency == 1 and workspace.Baseplate.CanCollide == false, "Default baseplate should be hidden beneath authored ground")
assert(house.Architecture.HouseNumberPlaque.SurfaceGui.TextLabel.Text == "BLACKTHORN HOUSE", "Exterior identity plaque missing")

local architecture = house.Architecture
assert(math.abs(architecture.WestWall.Position.Y + architecture.WestWall.Size.Y/2 - 10.8) < 0.02, "West wall must meet the roof eave")
assert(math.abs(architecture.FrontWall_L.Position.Y + architecture.FrontWall_L.Size.Y/2 - 10.8) < 0.02, "Front wall must meet the gable base")
local fascia = architecture:FindFirstChild("Fascia")
assert(math.abs(fascia.Position.Y - 11.75) < 0.02, "Fascia height must align with roof eave")
assert(math.abs(math.abs(fascia.Position.X) - 47.5) < 0.02, "Fascia must sit at the roof edge")
assert(math.abs(house.Interactive.FrontDoor.DoorLeaf.Size.Y - 9.5) < 0.02, "Front door must fit below the eave line")
assert(math.abs(architecture.FrontDoorFrame.Size.Y - 9.8) < 0.02, "Front door frame must fit the revised wall height")

return {
	passed = true,
	rooms = house:GetAttribute("RoomCount"),
	doors = doorCount,
	prompts = promptCount,
	gableEnds = gableCount,
	fasciaBoards = fasciaCount,
	descendants = #house:GetDescendants(),
	buildVersion = house:GetAttribute("BuildVersion"),
}
