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
local plaque = house.Architecture:FindFirstChild("HouseNumberPlaque")
assert(plaque and plaque.SurfaceGui.HouseName.Text == "BLACKTHORN HOUSE", "Exterior identity plaque missing")
assert(plaque.CanCollide == false and plaque.Position.Y > 11.5, "Exterior identity plaque must be nonblocking and mounted above the entry")
assert(house.Architecture:FindFirstChild("HousePlaqueFrame"), "Exterior plaque frame missing")
assert(#house.Architecture:GetChildren() >= 100, "House architecture unexpectedly incomplete")

local architecture = house.Architecture
assert(math.abs(architecture.WestWall_Above.Position.Y + architecture.WestWall_Above.Size.Y/2 - 10.8) < 0.02, "West wall must meet the roof eave")
assert(math.abs(architecture.FrontWall_L_Above.Position.Y + architecture.FrontWall_L_Above.Size.Y/2 - 10.8) < 0.02, "Front wall must meet the gable base")
local fascia = architecture:FindFirstChild("Fascia")
assert(math.abs(fascia.Position.Y - 11.75) < 0.02, "Fascia height must align with roof eave")
assert(math.abs(math.abs(fascia.Position.X) - 47.5) < 0.02, "Fascia must sit at the roof edge")
assert(math.abs(house.Interactive.FrontDoor.DoorLeaf.Size.Y - 9.5) < 0.02, "Front door must fit below the eave line")
assert(not architecture:FindFirstChild("FrontDoorFrame"), "Legacy solid front-door frame panel must be removed")
assert(architecture:FindFirstChild("FrontDoorFrame_Left"), "Front left entry jamb missing")
assert(architecture:FindFirstChild("FrontDoorFrame_Right"), "Front right entry jamb missing")
local frontHeader = architecture:FindFirstChild("FrontDoorFrame_Header")
assert(frontHeader and math.abs(frontHeader.Size.Y - 0.55) < 0.02, "Front entry header missing or malformed")


-- Regression checks for real window apertures, hinge-axis doors, gable closure and added details.
assert(house:GetAttribute("BuildVersion") == "Phase2-Blackthorn-HouseDesign-10", "Unexpected house build version")
local windowCenters = {
	{"LivingWindow", Vector3.new(-29,6.6,-35)},
	{"KitchenWindow", Vector3.new(29,6.6,-35)},
	{"BedroomWindow", Vector3.new(-47,6.6,22)},
	{"UtilityWindow", Vector3.new(47,6.6,22)},
	{"RearWindow", Vector3.new(0,6.6,35)},
}
for _, entry in ipairs(windowCenters) do
	local pane = architecture:FindFirstChild(entry[1].."_Glass")
	assert(pane and pane.Transparency >= 0.25, entry[1].." glass pane missing or opaque")
	for _, wall in ipairs(architecture:GetChildren()) do
		if wall:IsA("BasePart") and wall.Name:find("Wall") and not wall.Name:find("WaterDamage") then
			local localPoint = wall.CFrame:PointToObjectSpace(entry[2])
			local overlaps = math.abs(localPoint.X) < wall.Size.X/2-0.03
				and math.abs(localPoint.Y) < wall.Size.Y/2-0.03
				and math.abs(localPoint.Z) < wall.Size.Z/2-0.03
			assert(not overlaps, entry[1].." aperture is blocked by "..wall.Name)
		end
	end
end
for _, name in ipairs({"FrontDoor","LivingBedroomDoor","KitchenUtilityDoor","BedroomDoor","UtilityDoor"}) do
	local model = house.Interactive:FindFirstChild(name)
	local leaf = model and model:FindFirstChild("DoorLeaf")
	assert(leaf and model:GetAttribute("HingeSide") == "Left", name.." hinge metadata missing")
	local hingeDistance = (model:GetPivot().Position-leaf.Position).Magnitude
	assert(math.abs(hingeDistance-leaf.Size.X/2) < 0.05, name.." pivot must sit on the hinge edge")
	local closedPivot = model:GetPivot()
	model:PivotTo(closedPivot*CFrame.Angles(0,math.rad(30),0))
	assert((model:GetPivot().Position-closedPivot.Position).Magnitude < 0.01, name.." hinge moved during swing")
	model:PivotTo(closedPivot)
end
for _, name in ipairs({"LivingBedroomDoor","KitchenUtilityDoor","BedroomDoor","UtilityDoor"}) do
	assert(architecture:FindFirstChild(name.."_Header"), name.." interior frame missing")
end
local rayParams = RaycastParams.new()
rayParams.FilterType = Enum.RaycastFilterType.Include
rayParams.FilterDescendantsInstances = {architecture}
local frontGableHit = workspace:Raycast(Vector3.new(0,20,-39),Vector3.new(0,0,8),rayParams)
local rearGableHit = workspace:Raycast(Vector3.new(0,20,39),Vector3.new(0,0,-8),rayParams)
assert(frontGableHit and frontGableHit.Instance.Name == "FrontGableCenterInfill", "Front gable center seam is open")
assert(rearGableHit and rearGableHit.Instance.Name == "RearGableCenterInfill", "Rear gable center seam is open")
local designDetails = house:FindFirstChild("DesignRepairDetails")
assert(designDetails and #designDetails:GetChildren() == 30, "Roof/yard design details incomplete")


-- Walkability regressions: doors are aligned to the partition gaps and floor dressing is non-blocking.
assert(math.abs(house.Interactive.BedroomDoor.DoorLeaf.Position.Z - 19.5) < 0.02, "Bedroom door must be centered in its opening")
assert(math.abs(house.Interactive.UtilityDoor.DoorLeaf.Position.Z - 19.5) < 0.02, "Utility door must be centered in its opening")
assert(math.abs(architecture.WestPartitionRearA.Position.Z + architecture.WestPartitionRearA.Size.Z/2 - 16.2) < 0.02, "West rear partition A opening edge drifted")
assert(math.abs(architecture.WestPartitionRearB.Position.Z - architecture.WestPartitionRearB.Size.Z/2 - 24) < 0.02, "West rear partition B opening edge drifted")
assert(math.abs(architecture.EastPartitionRearA.Position.Z + architecture.EastPartitionRearA.Size.Z/2 - 16.2) < 0.02, "East rear partition A opening edge drifted")
assert(math.abs(architecture.EastPartitionRearB.Position.Z - architecture.EastPartitionRearB.Size.Z/2 - 24) < 0.02, "East rear partition B opening edge drifted")
for _, name in ipairs({"FoyerRunner","LivingRug","BedroomRug"}) do
	assert(house.InteriorDressing[name].CanCollide == false, name.." must remain decorative/non-colliding")
end
for _, name in ipairs({"FrontDoor","LivingBedroomDoor","KitchenUtilityDoor","BedroomDoor","UtilityDoor"}) do
	assert(house.Interactive[name].DoorLeaf.CanCollide == true, name.." must block passage while closed")
end

-- Manor art-pass regressions: authored details remain additive and non-colliding.
local art = house:FindFirstChild("ArtDirectionPass")
assert(art and art:GetAttribute("DesignVersion") == "Blackthorn-Manor-ArtPass-2", "Manor art pass missing")
local artParts = 0
for _, item in ipairs(art:GetDescendants()) do
	if item:IsA("BasePart") then
		artParts += 1
		assert(item.CanCollide == false, "Decorative art part must not collide: " .. item:GetFullName())
	end
end
assert(artParts >= 350, "Manor art pass is missing its architectural/story dressing")
assert(art:FindFirstChild("ExteriorCraft") and art.ExteriorCraft:FindFirstChild("ChimneyShaft"), "Chimney silhouette missing")
assert(art:FindFirstChild("InteriorCraft") and art.InteriorCraft:FindFirstChild("LivingWainscot_Top"), "Interior room detailing missing")
assert(art.InteriorCraft:FindFirstChild("KitchenBacksplash"), "Kitchen material detailing missing")
assert(art.InteriorCraft:FindFirstChild("LivingWainscotField"), "Recessed wainscot field missing")
assert(art.InteriorCraft:FindFirstChild("SofaFoot"), "Living furniture construction detail missing")
assert(art.InteriorCraft:FindFirstChild("DiningChairSpindle"), "Dining chair joinery missing")
assert(art.InteriorCraft:FindFirstChild("WardrobeDoorLeft"), "Bedroom wardrobe joinery missing")
assert(art.InteriorCraft:FindFirstChild("WasherDial"), "Utility equipment detail missing")

assert(house:GetAttribute("ArtDirectionVersion") == "Blackthorn-Manor-ArtPass-2", "House art version attribute is stale")
for _, name in ipairs({"FoyerUmbrellaStand","LivingFamilyPortrait","KitchenInterruptedTea","BedroomTravelTrunk","UtilityLeakCatchBucket"}) do
	assert(art.InteriorCraft:FindFirstChild(name), name .. " room-story vignette missing")
end
assert(art.YardCraft:FindFirstChild("PorchIvyLeaf"), "Selective porch planting missing")
local practicalCount = 0
for _, item in ipairs(workspace:GetDescendants()) do
	if item:IsA("PointLight") or item:IsA("SpotLight") or item:IsA("SurfaceLight") then practicalCount += 1 end
end
assert(practicalCount == 4, "Blackthorn dynamic-light budget must remain at four")
assert(game:GetService("Lighting").FogEnd == 360, "Atmospheric depth tuning missing")


-- Whole-house spatial and visual refinement acceptance.
local refinement=house:FindFirstChild("SpatialVisualRefinement")
assert(refinement and refinement:GetAttribute("RefinementVersion")=="Blackthorn-Manor-Refinement-1","Spatial visual refinement pass missing")
assert(house:GetAttribute("RefinementVersion")=="Blackthorn-Manor-Refinement-1","House refinement version is stale")
assert(house:GetAttribute("SpatialCorrectionsApplied")==true,"One-time spatial corrections were not recorded")
assert(math.abs(house.Interactive.HidingCloset:GetPivot().Position.X-8.5)<0.1,"Hiding closet must sit against the hall side wall")
assert(house.Interactive.HidingCloset:GetAttribute("HideOffset")==Vector3.new(0,-1.65,1.55),"Closet hide offset missing")
assert(not art.InteriorCraft:FindFirstChild("FoyerChairRail"),"Old foyer rail still crosses the room")
assert(refinement.RoomCraft:FindFirstChild("FoyerChairRail"),"Foyer side-wall rail missing")
assert(refinement.RoomCraft:FindFirstChild("FoyerClockBack").Position.X>10.5,"Foyer clock must be on the side wall, clear of the entry")
assert(math.abs(house.InteriorDressing.KitchenCounter.Position.Z-art.InteriorCraft.UpperCabinetDoor.Position.Z)<5,"Kitchen worktop and upper cabinets must form one coherent run")
assert(refinement.RoomCraft:FindFirstChild("KitchenIslandBase"),"Kitchen island focal work surface missing")
assert(math.abs(house.InteriorDressing.Washer.Position.X-40.5)<0.1,"Utility washer must be against the east-side zone")
assert(math.abs(house.InteriorDressing.StorageShelf.Position.X-22.5)<0.1,"Utility shelving must leave a central aisle")
local trunk=art.InteriorCraft.BedroomTravelTrunk
local wardrobe=house.InteriorDressing.Wardrobe
local function aabbOverlap(a,b)
	local amin=a.Position-a.Size/2; local amax=a.Position+a.Size/2
	local bmin=b.Position-b.Size/2; local bmax=b.Position+b.Size/2
	return amin.X<bmax.X and amax.X>bmin.X and amin.Y<bmax.Y and amax.Y>bmin.Y and amin.Z<bmax.Z and amax.Z>bmin.Z
end
assert(not aabbOverlap(trunk,wardrobe),"Bedroom travel trunk overlaps the wardrobe")
for _, name in ipairs({"FrontBayBase","RearPilaster","SidePilaster","GableOculusGlass","PorticoRoundel"}) do
	assert(refinement.FacadeDepth:FindFirstChild(name),name.." facade feature missing")
end
assert(refinement.EstateGrounds:FindFirstChild("EstateGatePier"),"Estate gate missing")
assert(refinement.CeilingStructure:FindFirstChild("Roof_West_InteriorLining"),"Interior ceiling lining missing")
assert(refinement.CeilingStructure:FindFirstChild("Roof_East_Rafter"),"Interior roof rafters missing")
assert((house.Yard.OutdoorSpawn.Position-Vector3.new(0,0.4,-77)).Magnitude<0.1,"Spawn must be inside the estate gate")
assert(house.Yard.OutdoorSpawn.CFrame.LookVector.Z>0.99,"Spawn must face the house")
local refinementParts=0
for _,item in ipairs(refinement:GetDescendants()) do
	if item:IsA("BasePart") then
		refinementParts+=1
		assert(item.CanCollide==false,"Refinement decoration must not collide: "..item:GetFullName())
	end
end
assert(refinementParts>=315,"Refinement pass is missing its architectural and room-detail layer")

local ceilingPass = workspace:FindFirstChild("BlackthornHouseCeilingPass")
assert(ceilingPass and ceilingPass:IsA("ModuleScript"), "Room ceiling pass module missing")
local firstCeilingBuild = require(ceilingPass).Build()
local ceilingRoot = house:FindFirstChild("RoomCeilings")
assert(ceilingRoot and ceilingRoot:GetAttribute("RoomCount") == 6, "Six room ceilings must be built")
assert(firstCeilingBuild.parts == 54, "Room ceiling detail count changed unexpectedly")
for _, roomName in ipairs({"Foyer","Living","Kitchen","Hall","Bedroom","Utility"}) do
	local roomCeiling = ceilingRoot:FindFirstChild(roomName)
	assert(roomCeiling, roomName.." ceiling group missing")
	local panel = roomCeiling:FindFirstChild(roomName.."CeilingPanel")
	assert(panel and panel:IsA("BasePart"), roomName.." ceiling panel missing")
	assert(math.abs(panel.Position.Y-10.49)<0.01 and math.abs(panel.Size.Y-0.38)<0.01, roomName.." ceiling height/thickness is invalid")
	for _, detail in ipairs(roomCeiling:GetDescendants()) do
		if detail:IsA("BasePart") then
			assert(not detail.CanCollide and not detail.CanTouch and not detail.CanQuery and not detail.CastShadow, "Ceiling detail must be non-interactive and low-cost: "..detail:GetFullName())
		end
	end
end
local beforeCeilingParts = #ceilingRoot:GetDescendants()
require(ceilingPass).Build()
local afterCeilingParts = #house.RoomCeilings:GetDescendants()
assert(beforeCeilingParts == afterCeilingParts, "Room ceiling pass must be idempotent")

local vignette = house:FindFirstChild("ManorVignetteModels")
assert(vignette and vignette:GetAttribute("DesignVersion") == "Blackthorn-Manor-Vignettes-1", "Manor vignette models missing")
assert(house:GetAttribute("VignetteVersion") == "Blackthorn-Manor-Vignettes-1", "House vignette version is stale")
local vignetteModels, vignetteParts = 0, 0
for _, child in ipairs(vignette:GetChildren()) do
	assert(child:IsA("Model"), "Vignette assemblies must be grouped as Models")
	vignetteModels += 1
end
for _, item in ipairs(vignette:GetDescendants()) do
	if item:IsA("BasePart") then
		vignetteParts += 1
		assert(item.Anchored and not item.CanCollide and not item.CanTouch and not item.CanQuery, "Vignette detail must be anchored and non-interactive: " .. item:GetFullName())
	end
end
assert(vignetteModels == 5, "Expected five authored room-vignette models")
assert(vignetteParts >= 80, "Room-vignette model details are incomplete")

return {
	passed = true,
	rooms = house:GetAttribute("RoomCount"),
	doors = doorCount,
	prompts = promptCount,
	gableEnds = gableCount,
	fasciaBoards = fasciaCount,
	descendants = #house:GetDescendants(),
	buildVersion = house:GetAttribute("BuildVersion"),
	artParts = artParts,
	refinementParts = refinementParts,
	vignetteModels = vignetteModels,
	vignetteParts = vignetteParts,
}