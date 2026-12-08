-- Blackthorn House acceptance checks. Run in Studio Edit mode after building the environment.
local house = workspace:FindFirstChild("BlackthornHouse")
assert(house and house:IsA("Model"), "BlackthornHouse model missing")
assert(house:GetAttribute("RoomCount") == 6, "Expected six readable house areas")

local promptCount, doorCount = 0, 0
for _, item in ipairs(house:GetDescendants()) do
	if item:IsA("ProximityPrompt") then
		promptCount += 1
		assert(item.MaxActivationDistance >= 10, "Prompt range below mobile-friendly target")
		assert(item.RequiresLineOfSight == false, "Prompt line-of-sight should not block touch interaction")
		if item.Name == "DoorPrompt" then doorCount += 1 end
	end
end
assert(promptCount == 7, "Expected five doors, one hiding prompt, and one flashlight pickup")
assert(doorCount == 5, "Expected five interactive doors")
assert(house.Interactive.HidingCloset.ClosetPromptAnchor.HidePrompt, "Hiding prompt missing")
assert(house.Interactive.EquipmentCrate.FlashlightPickup.FlashlightPrompt, "Flashlight pickup prompt missing")
assert(house.Yard.OutdoorSpawn:IsA("SpawnLocation"), "Outdoor spawn missing")
assert(house.Yard.GrassGround.CanCollide, "Authored ground must support character collision")
assert(workspace.Baseplate.Transparency == 1 and workspace.Baseplate.CanCollide == false, "Default baseplate should be hidden beneath authored ground")
assert(house.Architecture.HouseNumberPlaque.SurfaceGui.TextLabel.Text == "BLACKTHORN HOUSE", "Exterior identity plaque missing")

return {
	passed = true,
	rooms = house:GetAttribute("RoomCount"),
	doors = doorCount,
	prompts = promptCount,
	descendants = #house:GetDescendants(),
}
