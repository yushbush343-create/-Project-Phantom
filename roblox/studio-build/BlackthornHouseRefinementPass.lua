--!strict
-- Blackthorn Manor spatial correction and authored detail pass.
-- Additive, deterministic, idempotent; preserves the six-room shell and gameplay anchors.
local Pass = {}

local C = {
	stone = Color3.fromRGB(72, 74, 68),
	stoneLight = Color3.fromRGB(112, 108, 94),
	timber = Color3.fromRGB(48, 38, 32),
	timberEdge = Color3.fromRGB(83, 62, 46),
	plaster = Color3.fromRGB(117, 111, 97),
	linen = Color3.fromRGB(113, 105, 89),
	brass = Color3.fromRGB(135, 108, 66),
	glass = Color3.fromRGB(94, 112, 111),
	green = Color3.fromRGB(47, 63, 46),
	leaf = Color3.fromRGB(61, 76, 52),
}

local function makePart(parent: Instance, name: string, size: Vector3, cf: CFrame, color: Color3, material: Enum.Material, shape: Enum.PartType?)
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
	p.CastShadow = true
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	if shape then p.Shape = shape end
	p.Parent = parent
	return p
end

local function box(parent: Instance, name: string, pos: Vector3, size: Vector3, color: Color3, material: Enum.Material, yaw: number?)
	return makePart(parent, name, size, CFrame.new(pos) * CFrame.Angles(0, math.rad(yaw or 0), 0), color, material)
end

local function shiftNamed(root: Instance, name: string, delta: Vector3)
	for _, item in ipairs(root:GetDescendants()) do
		if item:IsA("BasePart") and item.Name == name then
			item.CFrame = item.CFrame + delta
		end
	end
end

local function shiftOne(root: Instance, name: string, delta: Vector3)
	local item = root:FindFirstChild(name, true)
	if item and item:IsA("BasePart") then item.CFrame = item.CFrame + delta end
end

local function frameSide(parent: Instance, name: string, x: number, y: number, z: number, width: number, height: number)
	local sign = if x < 0 then -1 else 1
	local faceX = x + sign * 0.22
	box(parent, name .. "_Head", Vector3.new(faceX,y+height/2,z), Vector3.new(0.42,0.34,width+0.8), C.timberEdge, Enum.Material.Wood)
	box(parent, name .. "_Sill", Vector3.new(faceX,y-height/2,z), Vector3.new(0.7,0.42,width+1.2), C.stoneLight, Enum.Material.Slate)
	for _, offset in ipairs({-width/2-0.16,width/2+0.16}) do
		box(parent, name .. "_Jamb", Vector3.new(faceX,y,z+offset), Vector3.new(0.42,height,0.34), C.timber, Enum.Material.Wood)
	end
	for _, offset in ipairs({-1,1}) do
		local shutterZ = z + offset*(width/2+0.95)
		box(parent, name .. "_Shutter", Vector3.new(faceX+sign*0.12,y,shutterZ), Vector3.new(0.62,height-0.5,1.45), C.timberEdge, Enum.Material.Wood)
		for row=1,5 do
			box(parent, name .. "_ShutterSlat", Vector3.new(faceX+sign*0.45,y-height/2+row*height/6,shutterZ), Vector3.new(0.12,0.13,1.35), C.timber, Enum.Material.Wood)
		end
	end
end

local function frameRear(parent: Instance, name: string, x: number, y: number, z: number, width: number, height: number)
	box(parent,name.."_Head",Vector3.new(x,y+height/2,z),Vector3.new(width+0.8,0.34,0.42),C.timberEdge,Enum.Material.Wood)
	box(parent,name.."_Sill",Vector3.new(x,y-height/2,z),Vector3.new(width+1.2,0.42,0.7),C.stoneLight,Enum.Material.Slate)
	for _, offset in ipairs({-width/2-0.16,width/2+0.16}) do
		box(parent,name.."_Jamb",Vector3.new(x+offset,y,z),Vector3.new(0.34,height,0.42),C.timber,Enum.Material.Wood)
	end
	for _, offset in ipairs({-1,1}) do
		local shutterX=x+offset*(width/2+0.95)
		box(parent,name.."_Shutter",Vector3.new(shutterX,y,z+0.12),Vector3.new(1.45,height-0.5,0.62),C.timberEdge,Enum.Material.Wood)
		for row=1,5 do
			box(parent,name.."_ShutterSlat",Vector3.new(shutterX,y-height/2+row*height/6,z+0.45),Vector3.new(1.35,0.13,0.12),C.timber,Enum.Material.Wood)
		end
	end
end

function Pass.Build()
	local house = workspace:FindFirstChild("BlackthornHouse")
	assert(house and house:IsA("Model"), "BlackthornHouse model is required")
	local old = house:FindFirstChild("SpatialVisualRefinement")
	if old then old:Destroy() end
	local root = Instance.new("Folder")
	root.Name = "SpatialVisualRefinement"
	root.Parent = house

	local architecture = house:WaitForChild("Architecture")
	local dressing = house:WaitForChild("InteriorDressing")
	local interactive = house:WaitForChild("Interactive")
	local art = house:WaitForChild("ArtDirectionPass")
	local interior = art:WaitForChild("InteriorCraft")
	local exterior = art:WaitForChild("ExteriorCraft")
	local yard = art:WaitForChild("YardCraft")
	local facade = Instance.new("Folder"); facade.Name = "FacadeDepth"; facade.Parent = root
	local rooms = Instance.new("Folder"); rooms.Name = "RoomCraft"; rooms.Parent = root
	local grounds = Instance.new("Folder"); grounds.Name = "EstateGrounds"; grounds.Parent = root
	local ceilings = Instance.new("Folder"); ceilings.Name = "CeilingStructure"; ceilings.Parent = root

	if house:GetAttribute("SpatialCorrectionsApplied") ~= true then
	-- Correct the foyer: the old rails crossed the room and the mirror/console floated off the side wall.
	for _, name in ipairs({"FoyerChairRail","FoyerCrownMoulding","FoyerClockBack","FoyerClockFace","FoyerClockHandHour","FoyerClockHandMinute"}) do
		local item = interior:FindFirstChild(name)
		if item then item:Destroy() end
	end
	shiftNamed(dressing,"FoyerConsole",Vector3.new(-2.2,0,0))
	shiftNamed(dressing,"ConsoleTop",Vector3.new(-2.2,0,0))
	shiftNamed(interior,"ConsoleDrawerFront",Vector3.new(-2.2,0,0))
	shiftNamed(interior,"ConsolePull",Vector3.new(-2.2,0,0))
	shiftOne(dressing,"FoyerMirror",Vector3.new(-4.55,0,1.0))
	local foyerMirror = dressing:FindFirstChild("FoyerMirror")
	if foyerMirror and foyerMirror:IsA("BasePart") then
		foyerMirror.Size = Vector3.new(0.25,5,3.2)
		foyerMirror.CFrame = CFrame.new(-11.48,8,-25) * CFrame.Angles(0,math.rad(90),0)
	end
	local oldMirrorFrame = interior:FindFirstChild("MirrorFrame_Top")
	if oldMirrorFrame then
		for _, item in ipairs(interior:GetChildren()) do
			if item.Name:find("MirrorFrame") then item:Destroy() end
		end
	end
	-- Correct the kitchen work triangle: align the sink/island run with its upper cabinets at the front wall.
	for _, name in ipairs({"KitchenCounter","CounterTop"}) do shiftNamed(dressing,name,Vector3.new(0,0,-24)) end
	for _, name in ipairs({"LowerCabinetDoor","LowerCabinetHandle","SinkBasin","SinkTapStem","SinkTapSpout","KitchenBacksplash","BacksplashJoint"}) do
		shiftNamed(interior,name,Vector3.new(0,0,-24))
	end

	-- Clear the central utility aisle by moving the washer to the east wall and shelving to the west/rear.
	for _, name in ipairs({"Washer","WasherDoor","WasherControlPanel","WasherDial"}) do
		shiftNamed(house,name,Vector3.new(11.5,0,0))
	end
	shiftNamed(house,"StorageShelf",Vector3.new(-19.5,0,0))
	shiftNamed(house,"StorageBox",Vector3.new(-19.5,0,0))

	-- Separate the bedroom travel trunk from the wardrobe and preserve a clear door-to-bed route.
	for _, name in ipairs({"BedroomTravelTrunk","BedroomTrunkLid","BedroomTrunkStrap"}) do
		shiftNamed(interior,name,Vector3.new(17.2,0,1.0))
	end

	-- Move the hiding closet to the right-hand wall so it no longer occupies the hall's centerline.
	local closet = interactive:WaitForChild("HidingCloset") :: Model
	closet:PivotTo(closet:GetPivot() + Vector3.new(8.5,0,0))
	closet:SetAttribute("HideOffset",Vector3.new(0,-1.65,1.55))

		house:SetAttribute("SpatialCorrectionsApplied",true)
	end

	for _, x in ipairs({-11.42,11.42}) do
		box(rooms,"FoyerChairRail",Vector3.new(x,5.75,-26),Vector3.new(0.22,0.22,17.4),C.timberEdge,Enum.Material.Wood)
		box(rooms,"FoyerCrownMoulding",Vector3.new(x,10.25,-26),Vector3.new(0.34,0.42,17.4),C.timber,Enum.Material.Wood)
	end
	-- The stopped clock belongs on the east foyer wall, not in the front-door opening.
	makePart(rooms,"FoyerClockBack",Vector3.new(2.1,2.1,0.22),CFrame.new(11.28,8.1,-27)*CFrame.Angles(0,math.rad(-90),0),C.timber,Enum.Material.Wood)
	makePart(rooms,"FoyerClockFace",Vector3.new(1.72,1.72,0.12),CFrame.new(11.13,8.1,-27)*CFrame.Angles(0,math.rad(-90),0),Color3.fromRGB(170,160,137),Enum.Material.SmoothPlastic,Enum.PartType.Cylinder)
	box(rooms,"FoyerClockHourHand",Vector3.new(11.02,8.16,-27.16),Vector3.new(0.06,0.58,0.07),C.timber,Enum.Material.Metal,-24)
	box(rooms,"FoyerClockMinuteHand",Vector3.new(11.02,8.34,-26.94),Vector3.new(0.06,0.82,0.07),C.timber,Enum.Material.Metal,8)
	for _, x in ipairs({-11.45,11.45}) do
		box(rooms,"FoyerPanelBase",Vector3.new(x,1.65,-26),Vector3.new(0.32,0.18,17.2),C.timber,Enum.Material.Wood)
	end
	-- Re-seat the mirror frame flush to the west wall.
	for _, item in ipairs(interior:GetChildren()) do
		if item.Name:find("MirrorFrame") then item:Destroy() end
	end
	for _, name in ipairs({"MirrorFrame_Top","MirrorFrame_Bottom","MirrorFrame_Left","MirrorFrame_Right"}) do
		-- Named separately so the frame remains deterministic and easy to audit.
		local isHorizontal = name:find("Top") or name:find("Bottom")
		local y = if name:find("Top") then 10.8 elseif name:find("Bottom") then 5.2 else 8.0
		local z = if name:find("Left") then -26.9 elseif name:find("Right") then -23.1 else -25
		local size = if isHorizontal then Vector3.new(0.34,0.22,3.8) else Vector3.new(0.34,5.6,0.22)
		box(rooms,name,Vector3.new(-11.42,y,z),size,C.timberEdge,Enum.Material.Wood)
	end

	
	-- Restore a continuous manor elevation on the rear and side walls.
	for _, span in ipairs({{-46,-8},{8,46}}) do
		local width=span[2]-span[1]
		local x=(span[1]+span[2])/2
		box(facade,"RearWaterTable",Vector3.new(x,2.65,35.78),Vector3.new(width,0.24,0.42),C.timber,Enum.Material.Wood)
		box(facade,"RearStringCourse",Vector3.new(x,11.18,35.78),Vector3.new(width,0.32,0.42),C.timberEdge,Enum.Material.Wood)
	end
	for _, side in ipairs({-1,1}) do
		local x=side*47.78
		box(facade,"SideWaterTable",Vector3.new(x,2.65,0),Vector3.new(0.42,0.24,67),C.timber,Enum.Material.Wood)
		box(facade,"SideStringCourse",Vector3.new(x,11.18,0),Vector3.new(0.42,0.32,67),C.timberEdge,Enum.Material.Wood)
		for _, z in ipairs({-34,34}) do
			for row=1,4 do
				box(facade,"StoneQuoin",Vector3.new(side*46.72,2.1+row*2.35,z),Vector3.new(0.85,0.9,0.85),row%2==0 and C.stoneLight or C.stone,Enum.Material.Cobblestone)
			end
		end
		frameSide(facade,"SideWindow",x,6.6,22,12,7)
	end
	frameRear(facade,"RearWindow",0,6.6,35.78,13,7)
	-- Side/rear elevations receive the same bay rhythm as the front, not blank plaster planes.
	for _, side in ipairs({-1,1}) do
		for _, z in ipairs({-29,-8,8,30}) do
			box(facade,"SidePilaster",Vector3.new(side*47.55,6.7,z),Vector3.new(0.62,8.9,0.58),C.timber,Enum.Material.Wood)
			box(facade,"SidePilasterFoot",Vector3.new(side*47.55,2.35,z),Vector3.new(0.9,0.42,0.82),C.timberEdge,Enum.Material.Wood)
			box(facade,"SidePilasterCap",Vector3.new(side*47.55,11.05,z),Vector3.new(0.9,0.34,0.82),C.timberEdge,Enum.Material.Wood)
		end
	end
	for _, x in ipairs({-42,-21,21,42}) do
		box(facade,"RearPilaster",Vector3.new(x,6.7,35.62),Vector3.new(0.58,8.9,0.62),C.timber,Enum.Material.Wood)
		box(facade,"RearPilasterFoot",Vector3.new(x,2.35,35.62),Vector3.new(0.82,0.42,0.9),C.timberEdge,Enum.Material.Wood)
		box(facade,"RearPilasterCap",Vector3.new(x,11.05,35.62),Vector3.new(0.82,0.34,0.9),C.timberEdge,Enum.Material.Wood)
	end
	-- Front window hoods and brackets create shadow lines at human scale.
	for _, x in ipairs({-29,29}) do
		box(facade,"FrontWindowHood",Vector3.new(x,10.45,-36.05),Vector3.new(15.2,0.42,1.1),C.timber,Enum.Material.Wood)
		for _, side in ipairs({-1,1}) do
			box(facade,"FrontWindowBracket",Vector3.new(x+side*6.2,9.9,-35.95),Vector3.new(0.48,1.0,0.72),C.timberEdge,Enum.Material.Wood,side*12)
		end
	end
	box(facade,"RearWindowFlowerBox",Vector3.new(0,2.95,36.1),Vector3.new(14.2,0.7,1.3),C.timber,Enum.Material.Wood)
	for _, x in ipairs({-5.5,-2.8,0,2.8,5.5}) do
		local planter=makePart(facade,"RearFlowerPlant",Vector3.new(1.4,0.9,1.1),CFrame.new(x,3.65,36.1),C.green,Enum.Material.Grass,Enum.PartType.Ball)
		planter.CastShadow=false
	end
	-- The entry portico reads as built joinery: bases, capitals and a lantern surround.
	for _, x in ipairs({-10,10}) do
		box(facade,"PorticoBase",Vector3.new(x,1.65,-46),Vector3.new(2.1,1.0,2.1),C.stoneLight,Enum.Material.Cobblestone)
		box(facade,"PorticoCapital",Vector3.new(x,12.85,-46),Vector3.new(1.9,0.62,1.9),C.timberEdge,Enum.Material.Wood)
		box(facade,"PorticoAbacus",Vector3.new(x,13.25,-46),Vector3.new(2.2,0.22,2.2),C.timber,Enum.Material.Wood)
	end

	-- Stronger gable edges and a proper timber pediment over the porch.
	for _, z in ipairs({-36.05,36.05}) do
		for _, side in ipairs({-1,1}) do
			makePart(facade,"GableBargeboard",Vector3.new(52,0.62,0.48),CFrame.new(side*23.5,20.2,z)*CFrame.Angles(0,0,math.rad(side<0 and 20 or -20)),C.timber,Enum.Material.Wood)
		end
		makePart(facade,"GableMedallion",Vector3.new(1.6,1.6,0.34),CFrame.new(0,19.4,z)*CFrame.Angles(math.rad(90),0,0),C.brass,Enum.Material.Metal,Enum.PartType.Cylinder)
	end
	for _, x in ipairs({-8,8}) do
		box(facade,"PorchPedimentBrace",Vector3.new(x,14.2,-45.1),Vector3.new(0.48,2.0,1.0),C.timberEdge,Enum.Material.Wood,x<0 and -22 or 22)
	end
	box(facade,"PorchPedimentBand",Vector3.new(0,14.65,-46.1),Vector3.new(19,0.32,0.55),C.timber,Enum.Material.Wood)

	-- Projecting front bays give the broad facade depth and make the principal windows feel inhabited.
	for _, x in ipairs({-29,29}) do
		box(facade,"FrontBayBase",Vector3.new(x,2.2,-37.0),Vector3.new(15.4,0.72,4.0),C.stone,Enum.Material.Cobblestone)
		box(facade,"FrontBaySill",Vector3.new(x,3.15,-38.0),Vector3.new(16.0,0.42,3.0),C.stoneLight,Enum.Material.Slate)
		box(facade,"FrontBayCornice",Vector3.new(x,10.45,-38.0),Vector3.new(16.0,0.48,3.0),C.timber,Enum.Material.Wood)
		box(facade,"FrontBayRoof",Vector3.new(x,10.78,-37.9),Vector3.new(16.6,0.22,3.4),Color3.fromRGB(45,50,49),Enum.Material.Slate)
		for _, side in ipairs({-1,1}) do
			local sx=x+side*7.45
			box(facade,"FrontBayReturn",Vector3.new(sx,6.7,-36.9),Vector3.new(0.42,7.0,2.5),C.timberEdge,Enum.Material.Wood)
			makePart(facade,"FrontBaySideGlass",Vector3.new(0.12,5.8,1.45),CFrame.new(sx-side*0.24,6.65,-37.1),C.glass,Enum.Material.Glass)
			box(facade,"FrontBayBracket",Vector3.new(sx,9.9,-37.5),Vector3.new(0.62,1.0,0.72),C.timber,Enum.Material.Wood)
		end
	end
	-- The porch pediment is layered like joinery, not a flat sign board.
	for i=1,5 do
		local width=18.5*(1-i/6)
		local y=15.0+i*0.42
		box(facade,"PorticoPedimentSlat",Vector3.new(0,y,-46.55),Vector3.new(width,0.16,0.42),i%2==0 and C.timber or C.timberEdge,Enum.Material.Wood)
	end
	makePart(facade,"PorticoRoundel",Vector3.new(1.7,1.7,0.28),CFrame.new(0,16.65,-46.82)*CFrame.Angles(math.rad(90),0,0),C.brass,Enum.Material.Metal,Enum.PartType.Cylinder)
	-- A low open estate gate frames the approach while keeping the spawn path unobstructed.
	for _, x in ipairs({-8,8}) do
		box(grounds,"EstateGatePier",Vector3.new(x,3.3,-85),Vector3.new(2.2,6.6,2.2),C.stone,Enum.Material.Cobblestone)
		box(grounds,"EstateGateCap",Vector3.new(x,6.85,-85),Vector3.new(2.8,0.45,2.8),C.stoneLight,Enum.Material.Slate)
		box(grounds,"EstateGateFinial",Vector3.new(x,7.45,-85),Vector3.new(0.8,0.8,0.8),C.brass,Enum.Material.Metal)
		for _, side in ipairs({-1,1}) do
			box(grounds,"OpenGateLeaf",Vector3.new(x+side*1.25,2.6,-83.9),Vector3.new(0.22,4.4,3.8),C.timber,Enum.Material.Metal,side*28)
			for bar=1,4 do
				box(grounds,"GateIronBar",Vector3.new(x+side*(0.2+bar*0.45),2.6,-83.9),Vector3.new(0.09,3.6,0.09),C.brass,Enum.Material.Metal)
			end
		end
	end

	-- A real attic oculus gives both gables a focal point and breaks the long roof silhouette.
	for _, z in ipairs({-36.42,36.42}) do
		makePart(facade,"GableOculusFrame",Vector3.new(5.0,5.0,0.46),CFrame.new(0,21.0,z)*CFrame.Angles(math.rad(90),0,0),C.timberEdge,Enum.Material.Wood,Enum.PartType.Cylinder)
		makePart(facade,"GableOculusGlass",Vector3.new(4.1,4.1,0.18),CFrame.new(0,21.0,z+(z<0 and -0.28 or 0.28))*CFrame.Angles(math.rad(90),0,0),C.glass,Enum.Material.Glass,Enum.PartType.Cylinder)
		box(facade,"GableOculusMullion",Vector3.new(0,21.0,z+(z<0 and -0.42 or 0.42)),Vector3.new(0.12,3.7,0.12),C.timber,Enum.Material.Wood)
		box(facade,"GableOculusMullion",Vector3.new(0,21.0,z+(z<0 and -0.42 or 0.42)),Vector3.new(3.7,0.12,0.12),C.timber,Enum.Material.Wood)
	end
	-- The portico receives a pitched crown instead of reading as a flat slab.
	for _, side in ipairs({-1,1}) do
		makePart(facade,"PorticoRoofRake",Vector3.new(13.8,0.58,0.82),CFrame.new(side*6.45,15.5,-46.3)*CFrame.Angles(0,0,math.rad(side<0 and 19 or -19)),C.timber,Enum.Material.Wood)
	end
	makePart(facade,"PorticoGableInset",Vector3.new(0.9,0.9,0.35),CFrame.new(0,16.25,-46.48),C.brass,Enum.Material.Metal,Enum.PartType.Cylinder)
	-- A compact kitchen island restores a useful work surface without blocking the room's route.
	box(rooms,"KitchenIslandBase",Vector3.new(29,3.05,-12.5),Vector3.new(12.5,2.8,3.2),C.timber,Enum.Material.Wood)
	box(rooms,"KitchenIslandTop",Vector3.new(29,4.55,-12.5),Vector3.new(13.4,0.28,4.0),C.stoneLight,Enum.Material.Slate)
	for _, x in ipairs({24,29,34}) do
		box(rooms,"KitchenIslandPanel",Vector3.new(x,3.0,-10.82),Vector3.new(4.4,2.2,0.12),C.timberEdge,Enum.Material.Wood)
		box(rooms,"KitchenIslandPull",Vector3.new(x+1.45,3.05,-10.72),Vector3.new(0.12,0.42,0.1),C.brass,Enum.Material.Metal)
	end
	box(rooms,"KitchenIslandBowl",Vector3.new(29,4.82,-12.5),Vector3.new(1.4,0.28,1.4),C.brass,Enum.Material.Metal)
	for _, x in ipairs({28.5,29.3,30.0}) do
		makePart(rooms,"KitchenIslandProduce",Vector3.new(0.48,0.42,0.48),CFrame.new(x,5.1,-12.5),C.green,Enum.Material.Grass,Enum.PartType.Ball)
	end
	-- Additional garden masses frame the approach and soften the broad lawn.
	for _, side in ipairs({-1,1}) do
		for i=1,4 do
			local x=side*(27+i*3.2)
			local p=makePart(grounds,"ApproachHedge",Vector3.new(3.6,2.7,3.2),CFrame.new(x,1.55,-61+(i%2)*1.4),i%2==0 and C.leaf or C.green,Enum.Material.Grass,Enum.PartType.Ball)
			p.CastShadow=false
		end
		for i=1,3 do
			local p=makePart(grounds,"TreeCanopyBranch",Vector3.new(1.0,7.5,1.0),CFrame.new(side*77,17+i*2.2,-42)*CFrame.Angles(0,0,math.rad((i-2)*24)),C.timber,Enum.Material.Wood)
			p.CastShadow=true
		end
	end

	-- Vaulted interior lining hides the raw dark roof underside and makes the rooms read as finished spaces.
	for _, roofName in ipairs({"Roof_West","Roof_East"}) do
		local roof=architecture:FindFirstChild(roofName)
		if roof and roof:IsA("BasePart") then
			makePart(ceilings,roofName.."_InteriorLining",Vector3.new(49,0.16,74),roof.CFrame*CFrame.new(0,-1.12,0),Color3.fromRGB(101,94,81),Enum.Material.WoodPlanks)
			for _, z in ipairs({-28,-14,0,14,28}) do
				makePart(ceilings,roofName.."_Rafter",Vector3.new(49,0.62,0.72),roof.CFrame*CFrame.new(0,-1.28,z),C.timber,Enum.Material.Wood)
			end
		end
	end
	box(ceilings,"RidgeBeam",Vector3.new(0,27.55,0),Vector3.new(1.2,0.9,74),C.timber,Enum.Material.Wood)

	-- Real window dressing gives the front rooms a human scale and softer silhouettes.
	for _, x in ipairs({-29,29}) do
		box(rooms,"CurtainRod",Vector3.new(x,10.15,-33.85),Vector3.new(15.2,0.16,0.16),C.brass,Enum.Material.Metal)
		for _, side in ipairs({-1,1}) do
			box(rooms,"WindowCurtain",Vector3.new(x+side*4.2,6.5,-34.05),Vector3.new(4.2,7.1,0.34),C.linen,Enum.Material.Fabric)
			box(rooms,"CurtainTie",Vector3.new(x+side*4.2,5.3,-33.82),Vector3.new(4.0,0.16,0.42),C.brass,Enum.Material.Fabric)
		end
	end
	-- Hall portraits and a continuous runner guide the player toward the rear rooms.
	box(rooms,"HallRunner",Vector3.new(0,1.28,7),Vector3.new(6.5,0.08,32),Color3.fromRGB(58,48,42),Enum.Material.Fabric)
	for _, z in ipairs({-5,5,15}) do
		for _, side in ipairs({-1,1}) do
			local x=side*11.35
			box(rooms,"HallPortraitFrame",Vector3.new(x,8.1,z),Vector3.new(0.28,3.2,2.3),C.timber,Enum.Material.Wood)
			box(rooms,"HallPortraitCanvas",Vector3.new(x-side*0.18,8.1,z),Vector3.new(0.08,2.7,1.8),Color3.fromRGB(91,91,79),Enum.Material.Fabric)
		end
	end
	-- Bedroom curtains and a quiet reading lamp, not more floor clutter.
	for _, z in ipairs({16.5,27.5}) do
		box(rooms,"BedroomCurtain",Vector3.new(-46.55,6.6,z),Vector3.new(0.36,6.8,3.2),C.linen,Enum.Material.Fabric)
	end
	box(rooms,"BedroomCurtainRod",Vector3.new(-46.55,10.2,22),Vector3.new(0.16,0.16,14.5),C.brass,Enum.Material.Metal)
	box(rooms,"BedroomReadingLampBase",Vector3.new(-18.8,5.2,19),Vector3.new(0.8,0.18,0.8),C.brass,Enum.Material.Metal)
	box(rooms,"BedroomReadingLampStem",Vector3.new(-18.8,6.0,19),Vector3.new(0.12,1.5,0.12),C.brass,Enum.Material.Metal)
	box(rooms,"BedroomReadingLampShade",Vector3.new(-18.8,6.9,19),Vector3.new(1.1,0.6,1.1),Color3.fromRGB(145,127,94),Enum.Material.Fabric)
	-- Utility laundry objects sit against the edges and leave the center aisle open.
	box(rooms,"LaundryHamper",Vector3.new(33,2.2,15.5),Vector3.new(3.2,2.4,3.2),C.timberEdge,Enum.Material.Wood)
	box(rooms,"LaundryHamperLid",Vector3.new(33,3.45,15.5),Vector3.new(3.3,0.18,3.3),C.linen,Enum.Material.Fabric)
	box(rooms,"UtilityWorkShelf",Vector3.new(29,8.4,32.5),Vector3.new(10,0.28,1.2),C.timber,Enum.Material.Wood)
	for _, x in ipairs({26,29,32}) do
		box(rooms,"UtilityJar",Vector3.new(x,9.15,32.5),Vector3.new(0.7,1.1,0.7),C.glass,Enum.Material.Glass)
	end

	-- Curated estate grounds: path-side planting, low beds and stone lantern plinths.
	for _, side in ipairs({-1,1}) do
		local x=side*18
		box(grounds,"GardenBedEdge",Vector3.new(x,0.32,-57),Vector3.new(13,0.45,5.2),C.stone,Enum.Material.Cobblestone)
		box(grounds,"GardenSoil",Vector3.new(x,0.56,-57),Vector3.new(12.2,0.12,4.5),Color3.fromRGB(48,45,38),Enum.Material.Ground)
		for i=1,5 do
			local px=x+(i-3)*2.1
			local p=makePart(grounds,"GardenShrub",Vector3.new(2.2,2.0,2.2),CFrame.new(px,1.4,-57+(i%2)*0.65),i%2==0 and C.leaf or C.green,Enum.Material.Grass,Enum.PartType.Ball)
			p.CastShadow=false
		end
		box(grounds,"PathLanternBase",Vector3.new(side*7.5,0.42,-59),Vector3.new(1.8,0.8,1.8),C.stoneLight,Enum.Material.Slate)
		box(grounds,"PathLanternPost",Vector3.new(side*7.5,2.0,-59),Vector3.new(0.28,2.8,0.28),C.timber,Enum.Material.Wood)
		box(grounds,"PathLanternCap",Vector3.new(side*7.5,3.55,-59),Vector3.new(1.1,0.3,1.1),C.timberEdge,Enum.Material.Wood)
		local lamp=box(grounds,"PathLanternGlass",Vector3.new(side*7.5,3.0,-59),Vector3.new(0.72,0.9,0.72),Color3.fromRGB(159,139,99),Enum.Material.Glass)
		lamp.Transparency=0.25
	end
	-- Low, irregular hedge clusters frame the property without blocking traversal.
	for _, x in ipairs({-58,-48,48,58}) do
		for i=1,3 do
			local z=-58+i*5
			local p=makePart(grounds,"EstateHedge",Vector3.new(4.2,2.3,3.8),CFrame.new(x,1.35,z),C.green,Enum.Material.Grass,Enum.PartType.Ball)
			p.CastShadow=false
		end
	end

	-- Tune existing practicals in place; the four-light budget is unchanged.
	local lighting=game:GetService("Lighting")
	lighting.ClockTime=18.35
	lighting.Brightness=2.8
	lighting.Ambient=Color3.fromRGB(97,99,102)
	lighting.OutdoorAmbient=Color3.fromRGB(69,79,87)
	lighting.FogColor=Color3.fromRGB(33,43,54)
	lighting.FogStart=110
	lighting.FogEnd=360
	lighting.GlobalShadows=true
	lighting.ShadowSoftness=0.28
	lighting.ExposureCompensation=0.30
	local atmosphere=lighting:FindFirstChildOfClass("Atmosphere")
	if atmosphere then
		atmosphere.Density=0.22
		atmosphere.Haze=1.18
		atmosphere.Color=Color3.fromRGB(122,140,156)
		atmosphere.Decay=Color3.fromRGB(38,48,64)
		atmosphere.Glare=0.02
		atmosphere.Offset=0.10
	end
	local grade=lighting:FindFirstChild("PhantomColorGrade")
	if grade and grade:IsA("ColorCorrectionEffect") then
		grade.Brightness=-0.02
		grade.Contrast=0.10
		grade.Saturation=-0.13
		grade.TintColor=Color3.fromRGB(214,222,232)
	end
	local bloom=lighting:FindFirstChild("PhantomBloom")
	if bloom and bloom:IsA("BloomEffect") then
		bloom.Intensity=0.19
		bloom.Size=22
		bloom.Threshold=1.65
	end
	local fixtures = {
		{ "PorchLantern", Vector3.new(0,10.5,-45), 1.35, 28, Color3.fromRGB(222,181,121) },
		{ "FoyerLantern", Vector3.new(-29,9.8,-4), 1.25, 28, Color3.fromRGB(219,190,143) },
		{ "HallLantern", Vector3.new(0,9.8,9), 1.05, 29, Color3.fromRGB(184,194,184) },
		{ "KitchenPractical", Vector3.new(29,9.8,-24), 1.30, 27, Color3.fromRGB(225,195,145) },
	}
	for _, item in ipairs(fixtures) do
		local fixture=house:FindFirstChild(item[1].."_Fixture",true)
		local light=fixture and fixture:FindFirstChildOfClass("PointLight")
		if fixture and fixture:IsA("BasePart") then fixture.CFrame=CFrame.new(item[2]) end
		if light then
			light.Brightness=item[3]
			light.Range=item[4]
			light.Color=item[5]
			light.Shadows=false
		end
	end
	root:SetAttribute("RefinementVersion","Blackthorn-Manor-Refinement-1")
	local count=0
	for _, item in ipairs(root:GetDescendants()) do if item:IsA("BasePart") then count+=1 end end
	root:SetAttribute("PartCount",count)
	house:SetAttribute("RefinementVersion","Blackthorn-Manor-Refinement-1")
	house:SetAttribute("BuildVersion","Phase2-Blackthorn-HouseDesign-9")
	return {version="Blackthorn-Manor-Refinement-1",parts=count}
end

return Pass