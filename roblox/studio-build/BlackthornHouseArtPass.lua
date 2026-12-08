--!strict
-- Blackthorn House Art Direction Pass
-- Additive, deterministic dressing. Does not rebuild or replace the working house.
local Pass = {}

local palette = {
	ink = Color3.fromRGB(35, 39, 39),
	timber = Color3.fromRGB(48, 39, 34),
	timberEdge = Color3.fromRGB(77, 57, 43),
	stone = Color3.fromRGB(57, 61, 59),
	stoneLight = Color3.fromRGB(83, 84, 77),
	plaster = Color3.fromRGB(105, 101, 88),
	linen = Color3.fromRGB(91, 91, 82),
	agedMetal = Color3.fromRGB(103, 88, 61),
	mutedGreen = Color3.fromRGB(55, 67, 58),
}

local function part(parent: Instance, name: string, size: Vector3, cf: CFrame, color: Color3, material: Enum.Material, shape: Enum.PartType?)
	local p = Instance.new("Part")
	p.Name = name
	p.Anchored = true
	p.Size = size
	p.CFrame = cf
	p.Color = color
	p.Material = material
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.CastShadow = true
	p.CanCollide = false
	p.CanTouch = false
	p.CanQuery = false
	if shape then p.Shape = shape end
	p.Parent = parent
	return p
end

local function box(parent: Instance, name: string, pos: Vector3, size: Vector3, color: Color3, material: Enum.Material, yaw: number?)
	return part(parent, name, size, CFrame.new(pos) * CFrame.Angles(0, math.rad(yaw or 0), 0), color, material)
end

local function panel(parent: Instance, name: string, center: Vector3, width: number, height: number, depth: number, color: Color3, horizontal: boolean?)
	local t = 0.22
	if horizontal then
		box(parent, name .. "_Top", center + Vector3.new(0,height/2,0), Vector3.new(width,t,depth), color, Enum.Material.Wood)
		box(parent, name .. "_Bottom", center - Vector3.new(0,height/2,0), Vector3.new(width,t,depth), color, Enum.Material.Wood)
		box(parent, name .. "_Left", center - Vector3.new(width/2,0,0), Vector3.new(t,height,depth), color, Enum.Material.Wood)
		box(parent, name .. "_Right", center + Vector3.new(width/2,0,0), Vector3.new(t,height,depth), color, Enum.Material.Wood)
	else
		box(parent, name .. "_Top", center + Vector3.new(0,height/2,0), Vector3.new(depth,t,width), color, Enum.Material.Wood)
		box(parent, name .. "_Bottom", center - Vector3.new(0,height/2,0), Vector3.new(depth,t,width), color, Enum.Material.Wood)
		box(parent, name .. "_Left", center - Vector3.new(0,0,width/2), Vector3.new(depth,height,t), color, Enum.Material.Wood)
		box(parent, name .. "_Right", center + Vector3.new(0,0,width/2), Vector3.new(depth,height,t), color, Enum.Material.Wood)
	end
end

function Pass.Build()
	local house = workspace:FindFirstChild("BlackthornHouse")
	assert(house and house:IsA("Model"), "BlackthornHouse model is required")
	local old = house:FindFirstChild("ArtDirectionPass")
	if old then old:Destroy() end
	local root = Instance.new("Folder")
	root.Name = "ArtDirectionPass"
	root:SetAttribute("DesignVersion", "Blackthorn-Manor-ArtPass-2")
	root.Parent = house

	local exterior = Instance.new("Folder"); exterior.Name = "ExteriorCraft"; exterior.Parent = root
	local interiors = Instance.new("Folder"); interiors.Name = "InteriorCraft"; interiors.Parent = root
	local yard = Instance.new("Folder"); yard.Name = "YardCraft"; yard.Parent = root

	-- Exterior: a coherent stone plinth and timber frame language.
	for _, z in ipairs({-35.72, 35.72}) do
		box(exterior, "MasonryPlinth", Vector3.new(0,1.65,z), Vector3.new(88,1.25,0.34), palette.stone, Enum.Material.Cobblestone)
		box(exterior, "PlinthCap", Vector3.new(0,2.35,z), Vector3.new(88,0.18,0.48), palette.stoneLight, Enum.Material.Slate)
	end
	for _, x in ipairs({-47.72,47.72}) do
		box(exterior, "SidePlinth", Vector3.new(x,1.65,0), Vector3.new(0.34,1.25,67), palette.stone, Enum.Material.Cobblestone)
		box(exterior, "SidePlinthCap", Vector3.new(x,2.35,0), Vector3.new(0.48,0.18,67), palette.stoneLight, Enum.Material.Slate)
	end

	-- Front facade horizontal rails are split around windows and the entrance.
	for _, span in ipairs({{-46,-36},{-22,-5},{5,22},{36,46}}) do
		local width = span[2]-span[1]
		local cx = (span[1]+span[2])/2
		box(exterior, "FacadeWaterTable", Vector3.new(cx,2.65,-35.78), Vector3.new(width,0.24,0.42), palette.timber, Enum.Material.Wood)
		box(exterior, "FacadeStringCourse", Vector3.new(cx,11.18,-35.78), Vector3.new(width,0.32,0.42), palette.timberEdge, Enum.Material.Wood)
	end
	for _, x in ipairs({-46.2,-12.8,12.8,46.2}) do
		box(exterior, "FrontTimberPost", Vector3.new(x,6.7,-35.82), Vector3.new(0.58,8.9,0.52), palette.timber, Enum.Material.Wood)
		box(exterior, "FrontPostFoot", Vector3.new(x,2.45,-35.82), Vector3.new(0.92,0.46,0.7), palette.timberEdge, Enum.Material.Wood)
	end
	-- Gable half-timbering follows the actual roof slope with stepped stud heights.
	for _, z in ipairs({-35.86,35.86}) do
		for _, item in ipairs({{-35,15.9},{-23,20.2},{-11,24.5},{0,27.1},{11,24.5},{23,20.2},{35,15.9}}) do
			local x, top = item[1], item[2]
			local h = math.max(1.2, top-11.9)
			box(exterior, "GableStud", Vector3.new(x,(top+11.9)/2,z), Vector3.new(0.48,h,0.42), palette.timber, Enum.Material.Wood)
		end
		box(exterior, "GableTieBeam", Vector3.new(0,15.0,z), Vector3.new(75,0.42,0.5), palette.timberEdge, Enum.Material.Wood)
	end
	-- Window drip ledges and layered shutter slats.
	for _, item in ipairs({{-29,-35,13},{29,-35,13},{-47,22,12},{47,22,10},{0,35,13}}) do
		local x,z,w = item[1],item[2],item[3]
		local horizontal = math.abs(z) > 30
		if horizontal then
			box(exterior,"WindowStoneSill",Vector3.new(x,3.15,z-(z<0 and 0.62 or -0.62)),Vector3.new(w+1.8,0.28,1.0),palette.stoneLight,Enum.Material.Slate)
		else
			box(exterior,"WindowStoneSill",Vector3.new(x+(x<0 and -0.62 or 0.62),3.15,z),Vector3.new(1.0,0.28,w+1.8),palette.stoneLight,Enum.Material.Slate)
		end
	end
	for _, x in ipairs({-36.2,-21.8,21.8,36.2}) do
		for _, y in ipairs({4.8,6.2,7.6,9.0}) do
			box(exterior,"ShutterSlat",Vector3.new(x,y,-36.22),Vector3.new(1.25,0.16,0.7),palette.timberEdge,Enum.Material.Wood)
		end
	end
	-- Porch: substantial bases, beam brackets, and a pitched-looking canopy edge.
	for _, x in ipairs({-10,10}) do
		box(exterior,"PorchColumnBase",Vector3.new(x,1.7,-46),Vector3.new(2.0,1.4,2.0),palette.stone,Enum.Material.Cobblestone)
		box(exterior,"PorchColumnCollar",Vector3.new(x,12.3,-46),Vector3.new(1.65,0.36,1.65),palette.timberEdge,Enum.Material.Wood)
		box(exterior,"PorchBracket",Vector3.new(x*0.78,12.2,-44.8),Vector3.new(0.5,1.4,2.1),palette.timber,Enum.Material.Wood, x < 0 and -28 or 28)
	end
	box(exterior,"PorchCanopyEdge",Vector3.new(0,14.0,-45.2),Vector3.new(25,0.42,2.1),palette.timber,Enum.Material.Wood)
	box(exterior,"PorchCanopyTop",Vector3.new(0,14.25,-43.8),Vector3.new(25,0.28,5.0),Color3.fromRGB(42,47,47),Enum.Material.Slate)
	-- Rainwater goods: restrained, continuous, and attached to the outer corners.
	for _, x in ipairs({-46.8,46.8}) do
		box(exterior,"Downpipe",Vector3.new(x,6.0,-34.9),Vector3.new(0.32,8.8,0.32),palette.agedMetal,Enum.Material.Metal)
		box(exterior,"DownpipeElbow",Vector3.new(x,1.65,-34.2),Vector3.new(0.34,0.34,1.5),palette.agedMetal,Enum.Material.Metal)
	end
	box(exterior,"FrontGutter",Vector3.new(0,12.0,-35.6),Vector3.new(88,0.22,0.32),palette.agedMetal,Enum.Material.Metal)

	-- Foyer: raised wall panel rhythm, console joinery, mirror frame, and threshold detail.
	for _, z in ipairs({-30,-25,-20}) do
		panel(interiors,"FoyerWallPanel",Vector3.new(-11.45,3.4,z),4.0,4.2,0.24,palette.timberEdge,false)
		panel(interiors,"FoyerWallPanel",Vector3.new(11.45,3.4,z),4.0,4.2,0.24,palette.timberEdge,false)
	end
	box(interiors,"FoyerChairRail",Vector3.new(0,4.9,-31.2),Vector3.new(22,0.22,0.26),palette.timber,Enum.Material.Wood)
	box(interiors,"FoyerCrownMoulding",Vector3.new(0,10.45,-31.2),Vector3.new(22,0.32,0.3),palette.timberEdge,Enum.Material.Wood)
	box(interiors,"ConsoleDrawerFront",Vector3.new(-7,3.7,-24.25),Vector3.new(4.2,0.7,0.16),palette.timberEdge,Enum.Material.Wood)
	for _, x in ipairs({-8,-6}) do
		box(interiors,"ConsolePull",Vector3.new(x,3.72,-24.12),Vector3.new(0.18,0.12,0.12),palette.agedMetal,Enum.Material.Metal)
	end
	panel(interiors,"MirrorFrame",Vector3.new(-7,8,-26.18),3.8,5.6,0.34,palette.timber,false)

	-- Living room: fireplace construction, hearth, corbels, and tailored upholstery seams.
	box(interiors,"FireplaceHearth",Vector3.new(-17,1.42,2.0),Vector3.new(8.4,0.34,4.4),palette.stoneLight,Enum.Material.Slate)
	box(interiors,"FireplaceLintel",Vector3.new(-17,9.0,2.72),Vector3.new(7.6,0.52,0.5),palette.timberEdge,Enum.Material.Wood)
	for _, x in ipairs({-19.6,-14.4}) do
		box(interiors,"MantelCorbel",Vector3.new(x,8.25,2.95),Vector3.new(0.6,1.1,0.6),palette.timber,Enum.Material.Wood)
	end
	for _, x in ipairs({-20.4,-17,-13.6}) do
		box(interiors,"HearthAshLog",Vector3.new(x,1.8,3.0),Vector3.new(1.3,0.28,0.34),Color3.fromRGB(39,39,36),Enum.Material.Wood, x*0.7)
	end
	for _, x in ipairs({-36,-31,-26}) do
		box(interiors,"SofaSeatSeam",Vector3.new(x,4.18,-4.55),Vector3.new(0.08,0.05,2.5),Color3.fromRGB(56,58,53),Enum.Material.Fabric)
	end
	box(interiors,"CoffeeTableLowerShelf",Vector3.new(-29,1.78,3),Vector3.new(7.8,0.22,3.8),palette.timber,Enum.Material.Wood)
	box(interiors,"LivingSideTable",Vector3.new(-42,2.0,-1),Vector3.new(3.0,0.35,3.0),palette.timberEdge,Enum.Material.Wood)
	for _, x in ipairs({-43,-41}) do box(interiors,"SideTableLeg",Vector3.new(x,1.5,-1),Vector3.new(0.22,1.0,0.22),palette.timber,Enum.Material.Wood) end

	-- Kitchen: real cabinet rhythm, handles, sink, tap, and counter work zones.
	for _, x in ipairs({18,23,28,33,38}) do
		box(interiors,"UpperCabinetDoor",Vector3.new(x,9,-29.82),Vector3.new(4.45,4.2,0.16),palette.timberEdge,Enum.Material.Wood)
		box(interiors,"UpperCabinetHandle",Vector3.new(x+1.55,8.9,-29.68),Vector3.new(0.12,0.62,0.12),palette.agedMetal,Enum.Material.Metal)
		box(interiors,"LowerCabinetDoor",Vector3.new(x,2.8,-2.35),Vector3.new(4.35,2.6,0.16),palette.timber,Enum.Material.Wood)
		box(interiors,"LowerCabinetHandle",Vector3.new(x+1.5,2.85,-2.18),Vector3.new(0.12,0.5,0.12),palette.agedMetal,Enum.Material.Metal)
	end
	box(interiors,"SinkBasin",Vector3.new(29,5.15,-4),Vector3.new(5.6,0.18,2.4),Color3.fromRGB(48,55,55),Enum.Material.Metal)
	box(interiors,"SinkTapStem",Vector3.new(29,5.8,-5.45),Vector3.new(0.18,1.1,0.18),palette.agedMetal,Enum.Material.Metal)
	box(interiors,"SinkTapSpout",Vector3.new(29,6.28,-5.0),Vector3.new(0.18,0.18,0.9),palette.agedMetal,Enum.Material.Metal)
	box(interiors,"FridgeHandle",Vector3.new(44.7,6.2,-22),Vector3.new(0.16,3.0,0.22),palette.agedMetal,Enum.Material.Metal)
	for _, z in ipairs({2.2,7.8}) do
		box(interiors,"DiningTableApron",Vector3.new(28,2.45,z),Vector3.new(11.5,0.45,0.3),palette.timber,Enum.Material.Wood)
	end
	box(interiors,"DiningTableRunner",Vector3.new(28,3.39,5),Vector3.new(1.5,0.08,5.8),Color3.fromRGB(65,68,61),Enum.Material.Fabric)

	-- Bedroom: headboard, bed rails, quilt folds, curtain drops, bedside drawer fronts.
	box(interiors,"BedHeadboard",Vector3.new(-30,5.1,18.4),Vector3.new(15.4,4.0,0.48),palette.timber,Enum.Material.Wood)
	box(interiors,"HeadboardInset",Vector3.new(-30,5.2,18.1),Vector3.new(12.8,2.8,0.12),palette.timberEdge,Enum.Material.Wood)
	for _, x in ipairs({-35,-30,-25}) do
		box(interiors,"QuiltFold",Vector3.new(x,4.08,25.2),Vector3.new(0.14,0.12,3.5),Color3.fromRGB(69,79,74),Enum.Material.Fabric, -5)
	end
	for _, x in ipairs({-36,-24}) do
		box(interiors,"CurtainDrop",Vector3.new(x,6.5,21.2),Vector3.new(1.5,6.6,0.42),Color3.fromRGB(65,68,62),Enum.Material.Fabric)
		box(interiors,"CurtainTie",Vector3.new(x,5.0,21.0),Vector3.new(1.6,0.16,0.55),palette.agedMetal,Enum.Material.Fabric)
	end
	box(interiors,"BedsideDrawer",Vector3.new(-19,3.4,17.0),Vector3.new(3.5,1.0,0.18),palette.timberEdge,Enum.Material.Wood)
	box(interiors,"BedsidePull",Vector3.new(-19,3.4,16.84),Vector3.new(0.48,0.12,0.12),palette.agedMetal,Enum.Material.Metal)

	-- Utility: exposed service pipework, brackets, drain and shelf edging.
	for _, x in ipairs({24,25.2}) do
		box(interiors,"UtilityPipe",Vector3.new(x,7.0,31.8),Vector3.new(0.22,10.5,0.22),palette.agedMetal,Enum.Material.Metal)
		for _, y in ipairs({3.2,8.2,12.0}) do
			box(interiors,"PipeBracket",Vector3.new(x,y,31.55),Vector3.new(0.55,0.16,0.22),palette.stoneLight,Enum.Material.Metal)
		end
	end
	box(interiors,"UtilityDrain",Vector3.new(38,1.38,31),Vector3.new(2.4,0.12,2.4),palette.stone,Enum.Material.Metal)
	box(interiors,"ShelfFrontLip",Vector3.new(42,10.0,20.4),Vector3.new(2.4,0.28,12.5),palette.timberEdge,Enum.Material.Wood)

	-- Yard: replace the dead-straight path impression with irregular, low-profile edging.
	for i=1,9 do
		local z = -83 + i*7.4
		local side = (i%2==0) and -1 or 1
		local x = side*(5.8 + (i%3)*0.7)
		box(yard,"PathEdgeStone",Vector3.new(x,0.12,z),Vector3.new(1.2,0.22,2.5),palette.stoneLight,Enum.Material.Slate,side*11)
	end


	-- Chimney: a strong, readable silhouette with a weathered masonry shaft and crown.
	box(exterior,"ChimneyShaft",Vector3.new(15,29.0,7),Vector3.new(5.2,11.0,5.4),palette.stone,Enum.Material.Brick)
	box(exterior,"ChimneyShoulder",Vector3.new(15,23.8,7),Vector3.new(6.2,0.55,6.4),palette.stoneLight,Enum.Material.Slate)
	box(exterior,"ChimneyCrown",Vector3.new(15,34.7,7),Vector3.new(6.2,0.72,6.4),palette.timber,Enum.Material.Brick)
	for _, x in ipairs({13.7,16.3}) do
		box(exterior,"ChimneyFlue",Vector3.new(x,35.25,7),Vector3.new(1.0,0.48,1.1),palette.ink,Enum.Material.Basalt)
	end

	-- Room-specific wainscot: panel rhythm follows each room's own wall length.
	for _, z in ipairs({-27,-18,-9,0,9}) do
		panel(interiors,"LivingWainscot",Vector3.new(-46.22,4.0,z),6.8,5.1,0.24,palette.timberEdge,false)
		panel(interiors,"KitchenWainscot",Vector3.new(46.22,4.0,z),6.8,5.1,0.24,palette.timberEdge,false)
	end
	for _, x in ipairs({-42,-32,-22}) do
		panel(interiors,"BedroomWainscot",Vector3.new(x,4.0,34.22),8.0,5.1,0.24,palette.timberEdge,true)
	end
	for _, x in ipairs({18,28,38}) do
		panel(interiors,"UtilityWainscot",Vector3.new(x,4.0,34.22),8.0,5.1,0.24,palette.timberEdge,true)
	end
	-- Exposed ceiling joists give the front rooms a more believable construction scale.
	for _, z in ipairs({-25,-14,-3,8}) do
		box(interiors,"LivingCeilingJoist",Vector3.new(-29,10.45,z),Vector3.new(32,0.42,0.62),palette.timber,Enum.Material.Wood)
		box(interiors,"KitchenCeilingJoist",Vector3.new(29,10.45,z),Vector3.new(32,0.42,0.62),palette.timber,Enum.Material.Wood)
	end
	-- Kitchen backsplash: restrained stone field with dark grout joints.
	box(interiors,"KitchenBacksplash",Vector3.new(29,6.25,-5.72),Vector3.new(25.5,2.1,0.16),palette.stoneLight,Enum.Material.CeramicTiles)
	for _, x in ipairs({18.5,23.7,28.9,34.1,39.3}) do
		box(interiors,"BacksplashJoint",Vector3.new(x,6.25,-5.61),Vector3.new(0.07,2.0,0.04),palette.ink,Enum.Material.Slate)
	end
	for _, y in ipairs({5.55,6.95}) do
		box(interiors,"BacksplashJoint",Vector3.new(29,y,-5.61),Vector3.new(25.2,0.07,0.04),palette.ink,Enum.Material.Slate)
	end


	-- Recessed-looking panel fields sit behind the wainscot frames, not on top of the trim.
	for _, z in ipairs({-27,-18,-9,0,9}) do
		box(interiors,"LivingWainscotField",Vector3.new(-46.02,4.0,z),Vector3.new(0.12,4.65,6.45),Color3.fromRGB(67,57,48),Enum.Material.WoodPlanks)
		box(interiors,"KitchenWainscotField",Vector3.new(46.02,4.0,z),Vector3.new(0.12,4.65,6.45),Color3.fromRGB(67,57,48),Enum.Material.WoodPlanks)
	end
	for _, x in ipairs({-42,-32,-22}) do
		box(interiors,"BedroomWainscotField",Vector3.new(x,4.0,34.02),Vector3.new(7.65,4.65,0.12),Color3.fromRGB(67,57,48),Enum.Material.WoodPlanks)
	end
	for _, x in ipairs({18,28,38}) do
		box(interiors,"UtilityWainscotField",Vector3.new(x,4.0,34.02),Vector3.new(7.65,4.65,0.12),Color3.fromRGB(67,57,48),Enum.Material.WoodPlanks)
	end

	-- Furniture construction details: feet, arms, chair rails, wardrobe doors and hardware.
	for _, x in ipairs({-37,-25}) do
		for _, z in ipairs({-6.3,-3.7}) do
			box(interiors,"SofaFoot",Vector3.new(x,1.55,z),Vector3.new(0.48,0.72,0.48),palette.timber,Enum.Material.Wood)
		end
	end
	box(interiors,"SofaLeftArm",Vector3.new(-38.6,3.5,-4.8),Vector3.new(1.0,2.1,3.2),Color3.fromRGB(67,68,62),Enum.Material.Fabric)
	box(interiors,"SofaRightArm",Vector3.new(-23.4,3.5,-4.8),Vector3.new(1.0,2.1,3.2),Color3.fromRGB(67,68,62),Enum.Material.Fabric)
	for _, x in ipairs({22,28,34}) do
		for _, z in ipairs({2.0,8.0}) do
			box(interiors,"DiningChairBackRail",Vector3.new(x,4.6,z+0.9),Vector3.new(2.2,0.28,0.28),palette.timberEdge,Enum.Material.Wood)
			for _, offset in ipairs({-0.65,0,0.65}) do
				box(interiors,"DiningChairSpindle",Vector3.new(x+offset,4.25,z+0.9),Vector3.new(0.14,1.1,0.14),palette.timber,Enum.Material.Wood)
			end
		end
	end
	box(interiors,"WardrobeDoorLeft",Vector3.new(-44.55,8,24.38),Vector3.new(0.16,12.8,2.2),palette.timberEdge,Enum.Material.Wood)
	box(interiors,"WardrobeDoorRight",Vector3.new(-44.55,8,27.62),Vector3.new(0.16,12.8,2.2),palette.timberEdge,Enum.Material.Wood)
	for _, z in ipairs({25.5,26.5}) do
		box(interiors,"WardrobeHandle",Vector3.new(-44.35,8,z),Vector3.new(0.14,0.9,0.14),palette.agedMetal,Enum.Material.Metal)
	end
	box(interiors,"WasherControlPanel",Vector3.new(29,7.65,19.82),Vector3.new(5.8,0.75,0.2),palette.ink,Enum.Material.Metal)
	for _, x in ipairs({27.2,29,30.8}) do
		part(interiors,"WasherDial",Vector3.new(0.42,0.42,0.18),CFrame.new(x,7.65,19.65),palette.agedMetal,Enum.Material.Metal,Enum.PartType.Cylinder)
	end


	-- Storytelling pass: each room gets one intentional, readable domestic-history vignette.
	-- Foyer: a stopped clock and a place for wet-weather belongings.
	local clockBack = part(interiors,"FoyerClockBack",Vector3.new(2.1,2.1,0.22),CFrame.new(0,8.1,-34.55),palette.timber,Enum.Material.Wood)
	clockBack.CanQuery=false
	local clockFace = part(interiors,"FoyerClockFace",Vector3.new(1.72,1.72,0.12),CFrame.new(0,8.1,-34.39),Color3.fromRGB(170,160,137),Enum.Material.SmoothPlastic,Enum.PartType.Cylinder)
	clockFace.CFrame = CFrame.new(0,8.1,-34.39)*CFrame.Angles(math.rad(90),0,0)
	box(interiors,"FoyerClockHandHour",Vector3.new(-0.16,8.18,-34.29),Vector3.new(0.12,0.62,0.06),palette.ink,Enum.Material.Metal,-24)
	box(interiors,"FoyerClockHandMinute",Vector3.new(0.13,8.38,-34.28),Vector3.new(0.08,0.9,0.06),palette.ink,Enum.Material.Metal,8)
	part(interiors,"FoyerUmbrellaStand",Vector3.new(1.05,1.65,1.05),CFrame.new(8.5,2.15,-24.5),palette.agedMetal,Enum.Material.Metal,Enum.PartType.Cylinder)
	for i=1,3 do
		box(interiors,"FoyerUmbrella",Vector3.new(8.05+i*0.32,3.6,-24.5),Vector3.new(0.12,3.2,0.12),Color3.fromRGB(49+i*4,55+i*3,53+i*2),Enum.Material.Wood,(i-2)*7)
	end
	-- Living room: two restrained family portraits, kept above the wainscot and clear of circulation.
	for i,z in ipairs({-22,-13}) do
		box(interiors,"LivingPortraitFrame",Vector3.new(-45.78,8.1,z),Vector3.new(0.28,3.7,2.8),palette.timber,Enum.Material.Wood)
		box(interiors,"LivingFamilyPortrait",Vector3.new(-45.59,8.1,z),Vector3.new(0.08,3.25,2.35),Color3.fromRGB(91,91,79),Enum.Material.Fabric)
		part(interiors,"PortraitSilhouetteHead",Vector3.new(0.62,0.62,0.18),CFrame.new(-45.48,8.75,z-0.25),Color3.fromRGB(58,56,49),Enum.Material.SmoothPlastic,Enum.PartType.Ball)
		box(interiors,"PortraitSilhouetteShoulders",Vector3.new(-45.48,7.75,z-0.25),Vector3.new(0.18,1.05,1.15),Color3.fromRGB(58,56,49),Enum.Material.Fabric)
	end
	box(interiors,"MantelKeepsakeBase",Vector3.new(-17,9.48,2.45),Vector3.new(2.2,0.16,0.72),palette.agedMetal,Enum.Material.Metal)
	box(interiors,"MantelKeepsakeFrame",Vector3.new(-17,10.1,2.55),Vector3.new(0.16,1.05,0.82),palette.timberEdge,Enum.Material.Wood,-4)
	box(interiors,"LivingBookStackBottom",Vector3.new(-30,2.25,3.1),Vector3.new(2.4,0.28,1.6),Color3.fromRGB(75,58,46),Enum.Material.Fabric,-5)
	box(interiors,"LivingBookStackTop",Vector3.new(-30.15,2.48,3.05),Vector3.new(2.0,0.18,1.5),Color3.fromRGB(87,78,61),Enum.Material.Fabric,4)
	-- Kitchen/dining: a paused cup of tea and a half-cleared place setting.
	part(interiors,"KitchenTeaSaucer",Vector3.new(0.92,0.12,0.92),CFrame.new(30.7,3.82,5.1),Color3.fromRGB(157,149,130),Enum.Material.CeramicTiles,Enum.PartType.Cylinder)
	part(interiors,"KitchenInterruptedTea",Vector3.new(0.56,0.62,0.56),CFrame.new(30.7,4.15,5.1),Color3.fromRGB(157,149,130),Enum.Material.CeramicTiles,Enum.PartType.Cylinder)
	box(interiors,"KitchenTeaSurface",Vector3.new(30.7,4.47,5.1),Vector3.new(0.46,0.035,0.46),Color3.fromRGB(48,43,35),Enum.Material.SmoothPlastic)
	box(interiors,"KitchenFoldedCloth",Vector3.new(25.5,3.78,5.3),Vector3.new(2.6,0.08,1.8),Color3.fromRGB(111,105,89),Enum.Material.Fabric,11)
	box(interiors,"KitchenRecipeBook",Vector3.new(25.1,3.91,5.25),Vector3.new(1.7,0.12,1.3),Color3.fromRGB(76,62,48),Enum.Material.Wood,-8)
	-- Bedroom: a travel trunk and a private keepsake imply an interrupted departure.
	box(interiors,"BedroomTravelTrunk",Vector3.new(-38.2,2.15,28.8),Vector3.new(5.2,2.0,3.4),Color3.fromRGB(62,51,42),Enum.Material.Wood)
	box(interiors,"BedroomTrunkLid",Vector3.new(-38.2,3.25,28.8),Vector3.new(5.35,0.32,3.55),Color3.fromRGB(78,62,48),Enum.Material.Wood)
	for _,x in ipairs({-40.0,-36.4}) do box(interiors,"BedroomTrunkStrap",Vector3.new(x,3.25,28.8),Vector3.new(0.22,2.0,3.58),palette.agedMetal,Enum.Material.Metal) end
	box(interiors,"BedroomLetter",Vector3.new(-19.0,3.96,18.9),Vector3.new(1.25,0.06,0.9),Color3.fromRGB(177,165,137),Enum.Material.Fabric,-13)
	box(interiors,"BedroomLetterFold",Vector3.new(-19.0,4.0,18.9),Vector3.new(0.05,0.025,0.9),Color3.fromRGB(115,103,81),Enum.Material.Fabric,-13)
	-- Utility: a maintenance catch bucket sits under the damp pipe run.
	part(interiors,"UtilityLeakCatchBucket",Vector3.new(1.35,1.25,1.35),CFrame.new(25.8,1.95,28.8),Color3.fromRGB(65,72,70),Enum.Material.Metal,Enum.PartType.Cylinder)
	box(interiors,"UtilityBucketRim",Vector3.new(25.8,2.6,28.8),Vector3.new(1.48,0.14,1.48),palette.agedMetal,Enum.Material.Metal)
	box(interiors,"UtilityDampWallPatch",Vector3.new(25.8,4.4,33.7),Vector3.new(3.8,4.2,0.12),Color3.fromRGB(65,70,64),Enum.Material.Slate)
	box(interiors,"UtilityLeakDrip",Vector3.new(25.8,2.8,33.58),Vector3.new(0.18,2.7,0.08),Color3.fromRGB(54,68,66),Enum.Material.Slate)
	-- Subtle exterior planting: a few asymmetrical ivy runs rooted at the porch bases.
	for _,x in ipairs({-10.8,10.7}) do
		for i=1,4 do
			local y=2.7+i*1.45
			local z=-46.0+(i%2==0 and 0.28 or -0.22)
			box(yard,"PorchIvyStem",Vector3.new(x+(i%2)*0.24,y,z),Vector3.new(0.13,1.7,0.12),Color3.fromRGB(48,66,49),Enum.Material.Grass,(i%2==0 and 8 or -7))
			part(yard,"PorchIvyLeaf",Vector3.new(0.52,0.22,0.36),CFrame.new(x+(i%2)*0.5,y+0.25,z-0.08)*CFrame.Angles(0,math.rad(i*31),math.rad(18)),Color3.fromRGB(58,77,55),Enum.Material.Grass,Enum.PartType.Ball)
		end
	end
	-- Rebalance the existing four practicals and atmospheric depth; do not add dynamic lights.
	local lighting=game:GetService("Lighting")
	lighting.FogStart=120
	lighting.FogEnd=360
	lighting.Ambient=Color3.fromRGB(166,170,176)
	lighting.OutdoorAmbient=Color3.fromRGB(158,169,180)
	local atmosphere=lighting:FindFirstChildOfClass("Atmosphere")
	if atmosphere then atmosphere.Density=0.22; atmosphere.Haze=1.25 end
	local grade=lighting:FindFirstChild("PhantomColorGrade")
	if grade and grade:IsA("ColorCorrectionEffect") then grade.Contrast=0.05; grade.Saturation=-0.12 end
	local function tuneLight(name: string, brightness: number, range: number, color: Color3)
		local fixture=house:FindFirstChild(name.."_Fixture",true)
		local light=fixture and fixture:FindFirstChildOfClass("PointLight")
		if light then light.Brightness=brightness; light.Range=range; light.Color=color end
	end
	tuneLight("PorchLantern",0.85,24,Color3.fromRGB(205,169,119))
	tuneLight("FoyerLantern",0.48,21,Color3.fromRGB(190,180,150))
	tuneLight("HallLantern",0.40,20,Color3.fromRGB(169,181,181))
	tuneLight("KitchenPractical",0.78,23,Color3.fromRGB(205,183,139))

	root:SetAttribute("PartCount", #root:GetDescendants())
	house:SetAttribute("ArtDirectionVersion", "Blackthorn-Manor-ArtPass-2")
	return root
end

return Pass