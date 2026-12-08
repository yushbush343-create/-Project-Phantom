-- Blackthorn House traversal acceptance. Run from the server Command Bar in Play mode.
-- This validates navmesh connectivity; it does not replace physical mobile-device testing.
local RunService = game:GetService("RunService")
assert(RunService:IsRunning(), "Run BlackthornHouseTraversalAcceptance in Play mode")

local PathfindingService = game:GetService("PathfindingService")
local house = workspace:FindFirstChild("BlackthornHouse")
assert(house and house:IsA("Model"), "BlackthornHouse model missing")

local doorNames = {"FrontDoor","LivingBedroomDoor","KitchenUtilityDoor","BedroomDoor","UtilityDoor"}
local savedDoors = {}
for _, name in ipairs(doorNames) do
	local model = house.Interactive:FindFirstChild(name)
	assert(model and model:FindFirstChild("DoorLeaf"), name.." missing")
	savedDoors[name] = {pivot = model:GetPivot(), canCollide = model.DoorLeaf.CanCollide}
end

local routes = {
	{name = "SpawnToFoyer", from = Vector3.new(0,3.2,-77), to = Vector3.new(0,3,-25)},
	{name = "FoyerToLiving", from = Vector3.new(0,3,-25), to = Vector3.new(-40,3,-15)},
	{name = "FoyerToKitchenDining", from = Vector3.new(0,3,-25), to = Vector3.new(40,3,-15)},
	{name = "FoyerToHallway", from = Vector3.new(0,3,-25), to = Vector3.new(0,3,15)},
	{name = "HallwayToBedroom", from = Vector3.new(0,3,15), to = Vector3.new(-42,3,15)},
	{name = "HallwayToUtilityStorage", from = Vector3.new(0,3,15), to = Vector3.new(35,3,15)},
	{name = "HallwayToHidingCloset", from = Vector3.new(0,3,15), to = house.Interactive.HidingCloset.ClosetPromptAnchor.Position},
}

local results = {}
local ok, err = pcall(function()
	for _, name in ipairs(doorNames) do
		local model = house.Interactive[name]
		model:PivotTo(savedDoors[name].pivot * CFrame.Angles(0, math.rad(82), 0))
		model.DoorLeaf.CanCollide = false
	end
	for _, name in ipairs({"FoyerRunner","LivingRug","BedroomRug"}) do
		assert(house.InteriorDressing[name].CanCollide == false, name.." must be decorative/non-colliding")
	end
	task.wait(0.5)

	for _, route in ipairs(routes) do
		local path = PathfindingService:CreatePath({
			AgentRadius = 1.5,
			AgentHeight = 5,
			AgentCanJump = true,
			WaypointSpacing = 3,
		})
		path:ComputeAsync(route.from, route.to)
		assert(path.Status == Enum.PathStatus.Success, route.name.." has no valid path")
		table.insert(results, {route = route.name, waypoints = #path:GetWaypoints(), status = path.Status.Name})
	end
end)

for _, name in ipairs(doorNames) do
	local model = house.Interactive[name]
	model:PivotTo(savedDoors[name].pivot)
	model.DoorLeaf.CanCollide = savedDoors[name].canCollide
end

assert(ok, tostring(err))
return {passed = true, routes = results, doorsRestored = true}
