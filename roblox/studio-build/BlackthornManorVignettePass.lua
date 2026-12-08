--!strict
-- Blackthorn Manor room-vignette model pass.
-- Five authored model assemblies; decorative-only, idempotent, and mobile-conscious.
local Pass = {}

local C = {
	wood = Color3.fromRGB(48, 37, 30),
	woodMid = Color3.fromRGB(78, 55, 39),
	woodLight = Color3.fromRGB(111, 82, 57),
	brass = Color3.fromRGB(126, 101, 61),
	brassDark = Color3.fromRGB(74, 61, 42),
	paper = Color3.fromRGB(190, 177, 145),
	paperLight = Color3.fromRGB(218, 207, 178),
	ink = Color3.fromRGB(54, 49, 43),
	porcelain = Color3.fromRGB(166, 163, 148),
	porcelainLight = Color3.fromRGB(205, 199, 178),
	tea = Color3.fromRGB(74, 53, 34),
	green = Color3.fromRGB(63, 77, 54),
	greenLight = Color3.fromRGB(100, 111, 70),
	fabric = Color3.fromRGB(83, 72, 61),
}

local function model(parent: Instance, name: string, role: string): Model
	local m = Instance.new("Model")
	m.Name = name
	m:SetAttribute("DesignRole", role)
	m.Parent = parent
	return m
end

local function part(parent: Instance, name: string, size: Vector3, cf: CFrame, color: Color3, material: Enum.Material, shape: Enum.PartType?): Part
	local p = Instance.new("Part")
	p.Name = name
	p.Size = size
	p.CFrame = cf
	p.Color = color
	p.Material = material
	p.Anchored = true
	p.CanCollide = false
	p.CanTouch = false
	p.CanQuery = false
	p.CastShadow = false
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	if shape then p.Shape = shape end
	p.Parent = parent
	return p
end

local function book(parent: Instance, name: string, center: CFrame, size: Vector3, cover: Color3)
	part(parent, name .. "_Cover", Vector3.new(size.X, size.Y, size.Z), center, cover, Enum.Material.Leather)
	part(parent, name .. "_Pages", Vector3.new(size.X - 0.12, size.Y * 0.48, size.Z - 0.12), center * CFrame.new(0, size.Y * 0.18, 0), C.paper, Enum.Material.Fabric)
	part(parent, name .. "_Spine", Vector3.new(size.X, size.Y * 0.72, 0.12), center * CFrame.new(0, 0, -size.Z * 0.44), C.woodMid, Enum.Material.Wood)
end

local function candle(parent: Instance, name: string, position: Vector3, height: number)
	part(parent, name .. "_Foot", Vector3.new(0.62, 0.12, 0.62), CFrame.new(position.X, position.Y + 0.06, position.Z), C.brass, Enum.Material.Metal, Enum.PartType.Cylinder)
	part(parent, name .. "_Stem", Vector3.new(0.18, 0.42, 0.18), CFrame.new(position.X, position.Y + 0.30, position.Z), C.brassDark, Enum.Material.Metal, Enum.PartType.Cylinder)
	part(parent, name .. "_Wax", Vector3.new(0.30, height, 0.30), CFrame.new(position.X, position.Y + 0.51 + height / 2, position.Z), C.paperLight, Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	part(parent, name .. "_Wick", Vector3.new(0.045, 0.12, 0.045), CFrame.new(position.X, position.Y + 0.51 + height + 0.05, position.Z), C.ink, Enum.Material.SmoothPlastic)
	local flame = part(parent, name .. "_Flame", Vector3.new(0.12, 0.20, 0.12), CFrame.new(position.X, position.Y + 0.51 + height + 0.18, position.Z), Color3.fromRGB(164, 103, 52), Enum.Material.Neon, Enum.PartType.Ball)
	flame.Transparency = 0.18
end

local function cup(parent: Instance, name: string, position: Vector3)
	part(parent, name .. "_Saucer", Vector3.new(0.92, 0.10, 0.92), CFrame.new(position.X, position.Y, position.Z), C.porcelainLight, Enum.Material.CeramicTiles, Enum.PartType.Cylinder)
	part(parent, name .. "_Cup", Vector3.new(0.48, 0.50, 0.48), CFrame.new(position.X, position.Y + 0.28, position.Z), C.porcelain, Enum.Material.CeramicTiles, Enum.PartType.Cylinder)
	part(parent, name .. "_Tea", Vector3.new(0.34, 0.025, 0.34), CFrame.new(position.X, position.Y + 0.535, position.Z), C.tea, Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	part(parent, name .. "_Handle", Vector3.new(0.14, 0.30, 0.12), CFrame.new(position.X + 0.28, position.Y + 0.30, position.Z), C.porcelain, Enum.Material.CeramicTiles)
end

local function plate(parent: Instance, name: string, position: Vector3)
	part(parent, name .. "_Rim", Vector3.new(1.55, 0.12, 1.55), CFrame.new(position.X, position.Y, position.Z), C.porcelainLight, Enum.Material.CeramicTiles, Enum.PartType.Cylinder)
	part(parent, name .. "_Well", Vector3.new(1.12, 0.055, 1.12), CFrame.new(position.X, position.Y + 0.075, position.Z), C.porcelain, Enum.Material.CeramicTiles, Enum.PartType.Cylinder)
end

local function BuildFoyer(parent: Instance)
	local m = model(parent, "FoyerArrivalVignette", "A neglected arrival table: correspondence, candle and household keys")
	book(m, "Ledger", CFrame.new(-10.45, 5.19, -25.0) * CFrame.Angles(0, math.rad(-8), 0), Vector3.new(1.65, 0.20, 1.08), C.woodMid)
	book(m, "GuestBook", CFrame.new(-10.05, 5.42, -25.03) * CFrame.Angles(0, math.rad(7), 0), Vector3.new(1.35, 0.16, 0.92), Color3.fromRGB(58, 65, 57))
	candle(m, "EntryCandle", Vector3.new(-8.05, 5.17, -25.0), 0.54)
	part(m, "KeyDish", Vector3.new(0.72, 0.12, 0.52), CFrame.new(-7.10, 5.18, -25.0), C.brassDark, Enum.Material.Metal, Enum.PartType.Cylinder)
	part(m, "BrassKeyStem", Vector3.new(0.78, 0.07, 0.09), CFrame.new(-7.10, 5.30, -25.0) * CFrame.Angles(0, 0, math.rad(8)), C.brass, Enum.Material.Metal)
	part(m, "BrassKeyBow", Vector3.new(0.22, 0.07, 0.22), CFrame.new(-7.48, 5.30, -25.0), C.brass, Enum.Material.Metal, Enum.PartType.Cylinder)
	part(m, "SealedLetter", Vector3.new(1.12, 0.035, 0.76), CFrame.new(-8.85, 5.13, -25.18) * CFrame.Angles(0, math.rad(12), 0), C.paperLight, Enum.Material.Fabric)
	part(m, "WaxSeal", Vector3.new(0.18, 0.05, 0.18), CFrame.new(-8.85, 5.18, -25.18), Color3.fromRGB(104, 42, 37), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	return m
end

local function BuildLiving(parent: Instance)
	local m = model(parent, "LivingRoomInterruptedReading", "A reading scene abandoned mid-evening")
	book(m, "OpenNovelLeft", CFrame.new(-30.5, 2.63, 2.65) * CFrame.Angles(0, math.rad(-10), 0), Vector3.new(1.65, 0.10, 1.15), C.woodMid)
	book(m, "OpenNovelRight", CFrame.new(-28.9, 2.63, 2.65) * CFrame.Angles(0, math.rad(10), 0), Vector3.new(1.65, 0.10, 1.15), Color3.fromRGB(57, 61, 53))
	cup(m, "ColdTea", Vector3.new(-26.1, 2.62, 4.15))
	candle(m, "ReadingCandle", Vector3.new(-26.6, 2.62, 1.55), 0.34)
	part(m, "FoldedNote", Vector3.new(1.18, 0.035, 0.72), CFrame.new(-29.1, 2.62, 4.35) * CFrame.Angles(0, math.rad(-14), 0), C.paper, Enum.Material.Fabric)
	part(m, "ReadingSpectacles_Left", Vector3.new(0.42, 0.055, 0.42), CFrame.new(-31.7, 2.63, 4.3), C.brassDark, Enum.Material.Metal, Enum.PartType.Cylinder)
	part(m, "ReadingSpectacles_Right", Vector3.new(0.42, 0.055, 0.42), CFrame.new(-31.05, 2.63, 4.3), C.brassDark, Enum.Material.Metal, Enum.PartType.Cylinder)
	part(m, "SpectacleBridge", Vector3.new(0.28, 0.045, 0.08), CFrame.new(-31.38, 2.66, 4.3), C.brass, Enum.Material.Metal)
	return m
end

local function BuildKitchen(parent: Instance)
	local m = model(parent, "KitchenLatePreparation", "A meal left unfinished in the manor kitchen")
	part(m, "ButcherBoard", Vector3.new(4.4, 0.18, 1.8), CFrame.new(23.4, 4.88, -28.0) * CFrame.Angles(0, math.rad(-7), 0), C.woodLight, Enum.Material.Wood)
	part(m, "BoardHandle", Vector3.new(0.8, 0.14, 0.48), CFrame.new(25.8, 4.89, -28.0) * CFrame.Angles(0, 0, math.rad(12)), C.woodMid, Enum.Material.Wood)
	part(m, "MixingBowl", Vector3.new(1.35, 0.58, 1.35), CFrame.new(31.4, 5.08, -28.0), C.porcelain, Enum.Material.CeramicTiles, Enum.PartType.Ball)
	part(m, "BowlContents", Vector3.new(0.82, 0.12, 0.82), CFrame.new(31.4, 5.34, -28.0), C.green, Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	part(m, "KettleBody", Vector3.new(1.05, 1.12, 1.05), CFrame.new(35.0, 5.34, -28.0), Color3.fromRGB(66, 71, 67), Enum.Material.Metal, Enum.PartType.Ball)
	part(m, "KettleLid", Vector3.new(0.72, 0.12, 0.72), CFrame.new(35.0, 5.91, -28.0), C.brass, Enum.Material.Metal, Enum.PartType.Cylinder)
	part(m, "KettleKnob", Vector3.new(0.22, 0.18, 0.22), CFrame.new(35.0, 6.06, -28.0), C.woodMid, Enum.Material.Wood, Enum.PartType.Ball)
	part(m, "KettleSpout", Vector3.new(0.68, 0.22, 0.22), CFrame.new(35.7, 5.55, -28.0) * CFrame.Angles(0, 0, math.rad(-18)), Color3.fromRGB(66, 71, 67), Enum.Material.Metal)
	part(m, "HerbPot", Vector3.new(0.9, 0.62, 0.9), CFrame.new(39.2, 5.05, -28.0), C.woodMid, Enum.Material.CeramicTiles, Enum.PartType.Cylinder)
	part(m, "HerbLeaves", Vector3.new(0.82, 0.62, 0.82), CFrame.new(39.2, 5.56, -28.0), C.greenLight, Enum.Material.Grass, Enum.PartType.Ball)
	part(m, "CarrotOne", Vector3.new(0.34, 0.34, 1.25), CFrame.new(22.5, 5.20, -28.0) * CFrame.Angles(0, 0, math.rad(22)), Color3.fromRGB(151, 86, 47), Enum.Material.SmoothPlastic)
	return m
end

local function BuildDining(parent: Instance)
	local m = model(parent, "DiningTableLastService", "A formal table set for a meal no one returned to")
	plate(m, "PlaceSettingWest", Vector3.new(23.8, 3.43, 5.0))
	plate(m, "PlaceSettingCenter", Vector3.new(28.0, 3.43, 5.0))
	plate(m, "PlaceSettingEast", Vector3.new(32.2, 3.43, 5.0))
	cup(m, "WestCup", Vector3.new(23.8, 3.51, 3.2))
	cup(m, "EastCup", Vector3.new(32.2, 3.51, 3.2))
	candle(m, "DiningTaper", Vector3.new(28.0, 3.43, 6.0), 0.68)
	part(m, "ServingPlatter", Vector3.new(1.8, 0.12, 1.2), CFrame.new(28.0, 3.46, 7.1), C.porcelainLight, Enum.Material.CeramicTiles, Enum.PartType.Cylinder)
	part(m, "Pear", Vector3.new(0.48, 0.72, 0.48), CFrame.new(27.6, 3.90, 7.1), C.greenLight, Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	part(m, "Apple", Vector3.new(0.58, 0.58, 0.58), CFrame.new(28.3, 3.82, 7.1), Color3.fromRGB(115, 57, 44), Enum.Material.SmoothPlastic, Enum.PartType.Ball)
	return m
end

local function BuildBedroom(parent: Instance)
	local m = model(parent, "BedroomNightstandMemory", "A private bedside still-life with a stopped clock")
	book(m, "BedsideDiary", CFrame.new(-20.0, 5.12, 19.2) * CFrame.Angles(0, math.rad(-9), 0), Vector3.new(1.55, 0.16, 1.08), Color3.fromRGB(61, 65, 55))
	book(m, "LooseLetters", CFrame.new(-19.8, 5.31, 19.15) * CFrame.Angles(0, math.rad(5), 0), Vector3.new(1.22, 0.10, 0.86), C.woodMid)
	part(m, "ClockFoot", Vector3.new(0.72, 0.16, 0.48), CFrame.new(-17.7, 5.12, 19.0), C.brassDark, Enum.Material.Metal)
	part(m, "ClockBody", Vector3.new(0.92, 0.88, 0.42), CFrame.new(-17.7, 5.57, 18.9), C.brass, Enum.Material.Metal)
	part(m, "ClockFace", Vector3.new(0.66, 0.66, 0.10), CFrame.new(-17.7, 5.58, 18.66), C.paperLight, Enum.Material.SmoothPlastic, Enum.PartType.Cylinder)
	part(m, "ClockHandLong", Vector3.new(0.04, 0.28, 0.025), CFrame.new(-17.7, 5.61, 18.59) * CFrame.Angles(0, 0, math.rad(38)), C.ink, Enum.Material.Metal)
	part(m, "ClockHandShort", Vector3.new(0.22, 0.04, 0.025), CFrame.new(-17.59, 5.57, 18.58), C.ink, Enum.Material.Metal)
	part(m, "PhotographFrame", Vector3.new(0.88, 0.12, 0.72), CFrame.new(-19.0, 5.15, 20.25) * CFrame.Angles(0, math.rad(16), 0), C.woodMid, Enum.Material.Wood)
	part(m, "Photograph", Vector3.new(0.66, 0.035, 0.50), CFrame.new(-19.0, 5.22, 20.25) * CFrame.Angles(0, math.rad(16), 0), C.fabric, Enum.Material.Fabric)
	return m
end

function Pass.Build()
	local house = workspace:FindFirstChild("BlackthornHouse")
	assert(house and house:IsA("Model"), "BlackthornHouse model is required")
	local dressing = house:FindFirstChild("InteriorDressing")
	assert(dressing and dressing:FindFirstChild("ConsoleTop") and dressing:FindFirstChild("CoffeeTable") and dressing:FindFirstChild("DiningTable") and dressing:FindFirstChild("KitchenCounter") and dressing:FindFirstChild("BedsideTable"), "Required room anchors are missing")
	local old = house:FindFirstChild("ManorVignetteModels")
	if old then old:Destroy() end
	local root = Instance.new("Folder")
	root.Name = "ManorVignetteModels"
	root:SetAttribute("DesignVersion", "Blackthorn-Manor-Vignettes-1")
	root.Parent = house
	BuildFoyer(root)
	BuildLiving(root)
	BuildKitchen(root)
	BuildDining(root)
	BuildBedroom(root)
	root:SetAttribute("ModelCount", 5)
	local partCount = 0
	for _, item in ipairs(root:GetDescendants()) do
		if item:IsA("BasePart") then partCount += 1 end
	end
	root:SetAttribute("PartCount", partCount)
	house:SetAttribute("VignetteVersion", "Blackthorn-Manor-Vignettes-1")
	return Pass.Validate()
end

function Pass.Validate()
	local house = workspace:FindFirstChild("BlackthornHouse")
	assert(house, "BlackthornHouse missing")
	local root = house:FindFirstChild("ManorVignetteModels")
	assert(root and root:GetAttribute("DesignVersion") == "Blackthorn-Manor-Vignettes-1", "Vignette model folder/version missing")
	local models = 0
	local parts = 0
	for _, child in ipairs(root:GetChildren()) do
		if child:IsA("Model") then models += 1 end
	end
	for _, item in ipairs(root:GetDescendants()) do
		if item:IsA("BasePart") then
			parts += 1
			assert(item.Anchored and not item.CanCollide and not item.CanTouch and not item.CanQuery, "Vignette part must be anchored and non-interactive: " .. item:GetFullName())
		end
	end
	assert(models == 5, "Expected five authored vignette models")
	assert(parts >= 80, "Vignette model assemblies are incomplete")
	assert(house:GetAttribute("VignetteVersion") == "Blackthorn-Manor-Vignettes-1", "House vignette version is stale")
	return {passed = true, models = models, parts = parts, version = house:GetAttribute("VignetteVersion")}
end

return Pass