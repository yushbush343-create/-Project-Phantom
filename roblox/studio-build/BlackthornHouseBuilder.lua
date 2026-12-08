--!strict
-- Blackthorn House: deterministic, repeatable Phase 2 environment builder.
local Builder = {}

local C = {
	wood = Color3.fromRGB(65, 49, 42),
	woodLight = Color3.fromRGB(104, 78, 61),
	plaster = Color3.fromRGB(132, 124, 108),
	plasterDark = Color3.fromRGB(119, 113, 100),
	trim = Color3.fromRGB(35, 39, 39),
	glass = Color3.fromRGB(65, 91, 101),
	rug = Color3.fromRGB(48, 43, 42),
	metal = Color3.fromRGB(47, 53, 54),
	linen = Color3.fromRGB(104, 100, 91),
}
local function part(parent: Instance, name: string, size: Vector3, cf: CFrame, color: Color3, material: Enum.Material?, transparency: number?, collide: boolean?)
	local p = Instance.new("Part")
	p.Name = name
	p.Anchored = true
	p.Size = size
	p.CFrame = cf
	p.Color = color
	p.Material = material or Enum.Material.Wood
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.CastShadow = true
	p.CanCollide = collide ~= false
	p.CanTouch = false
	p.CanQuery = true
	p.Transparency = transparency or 0
	p.Parent = parent
	return p
end
local function block(parent, name, x, y, z, sx, sy, sz, color, material, rot)
	return part(parent, name, Vector3.new(sx, sy, sz), CFrame.new(x,y,z) * CFrame.Angles(0, math.rad(rot or 0), 0), color, material)
end
local function prompt(parent: Instance, name: string, action: string, object: string, hold: number?)
	local pp = Instance.new("ProximityPrompt")
	pp.Name = name
	pp.ActionText = action
	pp.ObjectText = object
	pp.KeyboardKeyCode = Enum.KeyCode.E
	pp.HoldDuration = hold or 0.25
	pp.MaxActivationDistance = 10
	pp.RequiresLineOfSight = false
	pp.Parent = parent
	return pp
end
local function wallZ(parent, name, x, z, width, height, thickness, color)
	local wallHeight = math.min(height, 9.8)
	return block(parent,name,x,1+wallHeight/2,z,width,wallHeight,thickness,color,Enum.Material.Plaster)
end
local function wallX(parent, name, x, z, depth, height, thickness, color)
	local wallHeight = math.min(height, 9.8)
	return block(parent,name,x,1+wallHeight/2,z,thickness,wallHeight,depth,color,Enum.Material.Plaster)
end
local function wallWithWindowZ(parent, name, x, z, width, openingX, openingWidth, thickness, color)
	local bottomY, openingBottom, openingTop, topY = 1, 3.7, 9.5, 10.8
	local left, right = x-width/2, x+width/2
	block(parent,name.."_Below",x,(bottomY+openingBottom)/2,z,width,openingBottom-bottomY,thickness,color,Enum.Material.Plaster)
	block(parent,name.."_Above",x,(openingTop+topY)/2,z,width,topY-openingTop,thickness,color,Enum.Material.Plaster)
	local openingLeft, openingRight = openingX-openingWidth/2, openingX+openingWidth/2
	if openingLeft>left then block(parent,name.."_Left",(left+openingLeft)/2,(openingBottom+openingTop)/2,z,openingLeft-left,openingTop-openingBottom,thickness,color,Enum.Material.Plaster) end
	if openingRight<right then block(parent,name.."_Right",(openingRight+right)/2,(openingBottom+openingTop)/2,z,right-openingRight,openingTop-openingBottom,thickness,color,Enum.Material.Plaster) end
end
local function wallWithWindowX(parent, name, x, z, depth, openingZ, openingDepth, thickness, color)
	local bottomY, openingBottom, openingTop, topY = 1, 3.7, 9.5, 10.8
	local near, far = z-depth/2, z+depth/2
	block(parent,name.."_Below",x,(bottomY+openingBottom)/2,z,thickness,openingBottom-bottomY,depth,color,Enum.Material.Plaster)
	block(parent,name.."_Above",x,(openingTop+topY)/2,z,thickness,topY-openingTop,depth,color,Enum.Material.Plaster)
	local openingNear, openingFar = openingZ-openingDepth/2, openingZ+openingDepth/2
	if openingNear>near then block(parent,name.."_Near",x,(openingBottom+openingTop)/2,(near+openingNear)/2,thickness,openingTop-openingBottom,openingNear-near,color,Enum.Material.Plaster) end
	if openingFar<far then block(parent,name.."_Far",x,(openingBottom+openingTop)/2,(openingFar+far)/2,thickness,openingTop-openingBottom,far-openingFar,color,Enum.Material.Plaster) end
end
local function window(parent, name, x, z, width, height, alongX)
	local frame = C.trim
	if alongX then
		local planeZ = z + (z < 0 and -0.55 or 0.55)
		local pane = block(parent,name.."_Glass",x,6.6,planeZ,width,5.8,0.35,C.glass,Enum.Material.Glass)
			pane.Transparency=0.32; pane.CastShadow=false
		block(parent,name.."_Top",x,9.7,planeZ,width+1,0.45,0.8,frame,Enum.Material.Wood)
		block(parent,name.."_Bottom",x,3.5,planeZ,width+1,0.45,0.8,frame,Enum.Material.Wood)
		block(parent,name.."_Left",x-width/2,6.6,planeZ,0.45,6.5,0.8,frame,Enum.Material.Wood)
		block(parent,name.."_Right",x+width/2,6.6,planeZ,0.45,6.5,0.8,frame,Enum.Material.Wood)
		block(parent,name.."_Mullion",x,6.6,planeZ,0.22,5.8,0.65,frame,Enum.Material.Wood)
	else
		local planeX = x + (x < 0 and -0.55 or 0.55)
		local pane = block(parent,name.."_Glass",planeX,6.6,z,0.35,5.8,width,C.glass,Enum.Material.Glass)
			pane.Transparency=0.32; pane.CastShadow=false
		block(parent,name.."_Top",planeX,9.7,z,0.8,0.45,width+1,frame,Enum.Material.Wood)
		block(parent,name.."_Bottom",planeX,3.5,z,0.8,0.45,width+1,frame,Enum.Material.Wood)
		block(parent,name.."_Left",planeX,6.6,z-width/2,0.8,6.5,0.45,frame,Enum.Material.Wood)
		block(parent,name.."_Right",planeX,6.6,z+width/2,0.8,6.5,0.45,frame,Enum.Material.Wood)
		block(parent,name.."_Mullion",planeX,6.6,z,0.65,5.8,0.22,frame,Enum.Material.Wood)
	end
end
local function door(parent, name, x, z, yaw, width, height)
	local model = Instance.new("Model")
	model.Name = name
	model.Parent = parent
	local center = Vector3.new(x,1+height/2,z)
	local rotation = CFrame.Angles(0,math.rad(yaw),0)
	local function doorPart(partName, localPosition, size, color, material)
		local worldPosition = center + rotation:VectorToWorldSpace(localPosition)
		return part(model,partName,size,CFrame.new(worldPosition)*rotation,color,material)
	end
	local leaf = doorPart("DoorLeaf",Vector3.zero,Vector3.new(width,height,0.8),C.wood,Enum.Material.Wood)
	local inset = doorPart("InsetPanel",Vector3.new(0,0,-0.43),Vector3.new(width-1.2,height-2,0.12),C.woodLight,Enum.Material.Wood)
	inset.CanCollide = false
	local knob = doorPart("BrassKnob",Vector3.new(width*0.34,0,-0.55),Vector3.new(0.32,0.32,0.3),Color3.fromRGB(151,119,65),Enum.Material.Metal)
	knob.Shape = Enum.PartType.Ball
	prompt(leaf,"DoorPrompt","Open","Door",0.15)
	local hingePosition = center + rotation:VectorToWorldSpace(Vector3.new(-width/2,0,0))
	model.WorldPivot = CFrame.new(hingePosition)*rotation
	model:SetAttribute("DoorYaw",yaw)
	model:SetAttribute("HingeSide","Left")
	return model
end
local function light(parent, name, pos, color, brightness, range, shadows)
	local anchor = block(parent,name.."_Fixture",pos.X,pos.Y,pos.Z,0.45,0.45,0.45,Color3.fromRGB(52,49,43),Enum.Material.Metal)
	local l = Instance.new("PointLight")
	l.Color = color
	l.Brightness = brightness
	l.Range = range
	l.Shadows = shadows == true
	l.Parent = anchor
	return anchor
end
local function shrub(parent, name, x, z, scale)
	for i=1,3 do
		local s = part(parent,name..i,Vector3.new(scale,scale*0.8,scale),CFrame.new(x+(i-2)*scale*0.35,0.5+scale*0.35,z+(i%2)*scale*0.2),Color3.fromRGB(39+i*3,48+i*2,38),Enum.Material.Grass,0,false)
		s.Shape = Enum.PartType.Ball
	end
end

function Builder.Build()
	local existing = workspace:FindFirstChild("BlackthornHouse")
	if existing then existing:Destroy() end
	local house = Instance.new("Model")
	house.Name = "BlackthornHouse"
	house.Parent = workspace
	local architecture = Instance.new("Folder"); architecture.Name="Architecture"; architecture.Parent=house
	local dressing = Instance.new("Folder"); dressing.Name="InteriorDressing"; dressing.Parent=house
	local yard = Instance.new("Folder"); yard.Name="Yard"; yard.Parent=house
	local interactive = Instance.new("Folder"); interactive.Name="Interactive"; interactive.Parent=house
	block(yard,"GrassGround",0,-0.5,0,230,1,190,Color3.fromRGB(48,62,45),Enum.Material.Grass)

	local ground = workspace:FindFirstChild("Baseplate")
	if ground and ground:IsA("BasePart") then
		ground.Size=Vector3.new(230,2,190)
		ground.Position=Vector3.new(0,-1.5,0)
		ground.Material=Enum.Material.SmoothPlastic
		ground.Color=Color3.fromRGB(47,58,45)
		ground.Transparency=1
		ground.CanCollide=false
		ground.TopSurface=Enum.SurfaceType.Smooth
		ground.BottomSurface=Enum.SurfaceType.Smooth
	end

	-- Foundation, floor and outer shell. The front of the property faces -Z.
	block(architecture,"StoneFoundation",0,0.2,0,96,1.2,72,Color3.fromRGB(48,48,45),Enum.Material.Concrete)
	block(architecture,"InteriorFloor",0,1.05,0,92,0.35,68,Color3.fromRGB(71,59,48),Enum.Material.WoodPlanks)
	-- Exterior wall sections are split around real window apertures; panes sit inside the openings.
	wallWithWindowZ(architecture,"FrontWall_L",-25,-35,42,-29,13,1.2,C.plasterDark)
	wallWithWindowZ(architecture,"FrontWall_R",25,-35,42,29,13,1.2,C.plasterDark)
	wallWithWindowZ(architecture,"RearWall",0,35,92,0,13,1.2,C.plasterDark)
	wallWithWindowX(architecture,"WestWall",-47,0,70,22,12,1.2,C.plasterDark)
	wallWithWindowX(architecture,"EastWall",47,0,70,22,10,1.2,C.plasterDark)
	-- Interior partitions create six readable spaces with wide, deliberate openings.
	wallX(architecture,"WestPartitionFrontA",-12,-32,6,18,0.8,C.plaster)
	wallX(architecture,"WestPartitionFrontB",-12,-17,12,18,0.8,C.plaster)
	wallX(architecture,"WestPartitionRearA",-12,8.1,16.2,18,0.8,C.plaster)
	wallX(architecture,"WestPartitionRearB",-12,29.25,10.5,18,0.8,C.plaster)
	wallX(architecture,"EastPartitionFrontA",12,-32,6,18,0.8,C.plaster)
	wallX(architecture,"EastPartitionFrontB",12,-17,12,18,0.8,C.plaster)
	wallX(architecture,"EastPartitionRearA",12,8.1,16.2,18,0.8,C.plaster)
	wallX(architecture,"EastPartitionRearB",12,29.25,10.5,18,0.8,C.plaster)
	wallZ(architecture,"LivingBedroomDividerA",-40.5,12,13,18,0.8,C.plaster)
	wallZ(architecture,"LivingBedroomDividerB",-17.5,12,13,18,0.8,C.plaster)
	wallZ(architecture,"KitchenUtilityDividerA",17.5,12,13,18,0.8,C.plaster)
	wallZ(architecture,"KitchenUtilityDividerB",40.5,12,13,18,0.8,C.plaster)
	wallZ(architecture,"HallRearWall",0,32,24,18,0.8,C.plaster)
	-- Gable roof: matched eaves, sealed gable ends, and a continuous ridge.
	part(architecture,"Roof_West",Vector3.new(50,2,76),CFrame.new(-24,20.3,0)*CFrame.Angles(0,0,math.rad(20)),Color3.fromRGB(38,43,43),Enum.Material.Slate)
	part(architecture,"Roof_East",Vector3.new(50,2,76),CFrame.new(24,20.3,0)*CFrame.Angles(0,0,math.rad(-20)),Color3.fromRGB(38,43,43),Enum.Material.Slate)
	for _,z in ipairs({-35.1,35.1}) do
		for _,side in ipairs({-1,1}) do
			local gable = Instance.new("WedgePart")
			gable.Name = (z < 0 and "FrontGable" or "RearGable") .. (side < 0 and "_West" or "_East")
			gable.Anchored = true
			gable.Size = Vector3.new(1.2,17.1,47)
			gable.CFrame = CFrame.new(side*24,19.35,z) * CFrame.Angles(0,math.rad(side < 0 and 90 or -90),0)
			gable.Color = C.plasterDark
			gable.Material = Enum.Material.Plaster
			gable.TopSurface = Enum.SurfaceType.Smooth
			gable.BottomSurface = Enum.SurfaceType.Smooth
			gable.CastShadow = true
			gable.Parent = architecture
		end
	end
	-- Close the narrow center seam left between the mirrored gable-end wedges.
	for _,z in ipairs({-35.1,35.1}) do
		part(architecture,z<0 and "FrontGableCenterInfill" or "RearGableCenterInfill",Vector3.new(1.2,17.1,1.2),CFrame.new(0,19.35,z),C.plasterDark,Enum.Material.Plaster)
	end
	block(architecture,"RidgeCap",0,28.7,0,2.4,0.7,78,Color3.fromRGB(29,33,34),Enum.Material.Metal)
	for _,x in ipairs({-47.5,47.5}) do block(architecture,"Fascia",x,11.75,0,1.2,1.2,76,C.wood,Enum.Material.Wood) end

	-- Porch, front steps and entry.
	block(architecture,"PorchDeck",0,0.8,-41,24,0.8,13,Color3.fromRGB(66,53,43),Enum.Material.WoodPlanks)
	for _,x in ipairs({-10,10}) do
		block(architecture,"PorchPost",x,7,-46,1.2,12,1.2,C.wood,Enum.Material.Wood)
		block(architecture,"PostCap",x,13.2,-46,1.8,0.5,1.8,Color3.fromRGB(83,65,51),Enum.Material.Wood)
	end
	block(architecture,"PorchLintel",0,13,-46,23,1.1,1.5,C.wood,Enum.Material.Wood)
	block(architecture,"PorchRailLeft",-10,2.4,-42,0.5,2.6,7,C.woodLight,Enum.Material.Wood)
	block(architecture,"PorchRailRight",10,2.4,-42,0.5,2.6,7,C.woodLight,Enum.Material.Wood)
	-- Keep the front entry genuinely traversable: two jambs and a header, never a solid panel.
	block(architecture,"FrontDoorFrame_Left",-3.9,5.9,-35.9,0.65,9.8,1.35,C.woodLight,Enum.Material.Wood)
	block(architecture,"FrontDoorFrame_Right",3.9,5.9,-35.9,0.65,9.8,1.35,C.woodLight,Enum.Material.Wood)
	block(architecture,"FrontDoorFrame_Header",0,10.75,-35.9,8.5,0.55,1.35,C.woodLight,Enum.Material.Wood)
	-- Mount the property name in the gable, clear of the entry opening and lintel.
	local plaqueFrame=block(architecture,"HousePlaqueFrame",0,13.2,-36.0,15.4,1.8,0.6,Color3.fromRGB(65,49,42),Enum.Material.Wood)
	plaqueFrame.CanCollide=false; plaqueFrame.CanTouch=false; plaqueFrame.CanQuery=false
	local plaque=block(architecture,"HouseNumberPlaque",0,13.2,-36.38,14.6,1.15,0.16,Color3.fromRGB(41,47,45),Enum.Material.Metal)
	plaque.CanCollide=false; plaque.CanTouch=false; plaque.CanQuery=false; plaque.CastShadow=false
	local gui=Instance.new("SurfaceGui"); gui.Face=Enum.NormalId.Front; gui.SizingMode=Enum.SurfaceGuiSizingMode.PixelsPerStud; gui.PixelsPerStud=45; gui.Parent=plaque
	local label=Instance.new("TextLabel"); label.Name="HouseName"; label.Size=UDim2.fromScale(1,1); label.BackgroundTransparency=1; label.Text="BLACKTHORN HOUSE"; label.TextColor3=Color3.fromRGB(196,187,160); label.Font=Enum.Font.GothamMedium; label.TextScaled=true; label.Parent=gui
	for _,x in ipairs({-7.15,7.15}) do
		local rivet=part(architecture,"HousePlaqueRivet",Vector3.new(0.18,0.18,0.08),CFrame.new(x,13.2,-36.51),Color3.fromRGB(151,119,65),Enum.Material.Metal,nil,false)
		rivet.Shape=Enum.PartType.Ball; rivet.CanQuery=false; rivet.CastShadow=false
	end
	for _,x in ipairs({-29,29}) do
		block(architecture,"WindowShutter",x-7.2,6.6,-35.95,1.2,6.5,0.5,C.wood,Enum.Material.Wood)
		block(architecture,"WindowShutter",x+7.2,6.6,-35.95,1.2,6.5,0.5,C.wood,Enum.Material.Wood)
	end
	block(architecture,"FrontWallWaterDamage",-41,4.2,-35.8,7,4,0.18,Color3.fromRGB(66,72,67),Enum.Material.Slate)
	block(architecture,"FrontWallWaterDamage",40,3.2,-35.8,5,2.4,0.18,Color3.fromRGB(66,72,67),Enum.Material.Slate)
	for i=1,3 do block(architecture,"FrontStep"..i,0,0.3-i*0.08,-48-i*1.8,13,0.6,2.2,Color3.fromRGB(77,77,70),Enum.Material.Concrete) end
	door(interactive,"FrontDoor",0,-34.1,0,7,9.5)
	door(interactive,"LivingBedroomDoor",-29,12,0,5,9.5)
	door(interactive,"KitchenUtilityDoor",29,12,0,5,9.5)
	door(interactive,"BedroomDoor",-12,19.5,90,5,9.5)
	door(interactive,"UtilityDoor",12,19.5,90,5,9.5)
	-- Interior door jambs make each threshold legible and hide the wall cut edges.
	for _,name in ipairs({"LivingBedroomDoor","KitchenUtilityDoor","BedroomDoor","UtilityDoor"}) do
		local model=interactive:FindFirstChild(name)
		local leaf=model and model:FindFirstChild("DoorLeaf")
		if leaf then
			for _,side in ipairs({-1,1}) do
				local pos=leaf.CFrame:PointToWorldSpace(Vector3.new(side*(leaf.Size.X/2+0.28),0,0))
				part(architecture,name.."_Jamb"..side,Vector3.new(0.55,9.8,1.35),CFrame.new(pos.X,5.9,pos.Z)*leaf.CFrame.Rotation,C.wood,Enum.Material.Wood,nil,true)
			end
			local top=leaf.CFrame:PointToWorldSpace(Vector3.new(0,4.95,0))
			part(architecture,name.."_Header",Vector3.new(leaf.Size.X+1.1,0.55,1.35),CFrame.new(top)*leaf.CFrame.Rotation,C.wood,Enum.Material.Wood,nil,true)
		end
	end

	-- Windows: darkened glass, thick timber frames and mullions.
	window(architecture,"LivingWindow",-29,-35,13,7,true)
	window(architecture,"KitchenWindow",29,-35,13,7,true)
	window(architecture,"BedroomWindow",-47,22,12,7,false)
	window(architecture,"UtilityWindow",47,22,10,7,false)
	window(architecture,"RearWindow",0,35,13,7,true)
	-- Weathering strips and exterior trim.
	for _,z in ipairs({-27,27}) do
		block(architecture,"FoundationTrim",-47,2,z,1.5,1,16,C.wood,Enum.Material.Wood)
		block(architecture,"FoundationTrim",47,2,z,1.5,1,16,C.wood,Enum.Material.Wood)
	end

	-- Foyer: entry console, mirror and scattered belongings.
	local foyerRunner=block(dressing,"FoyerRunner",0,1.28,-25,7,0.08,13,C.rug,Enum.Material.Fabric); foyerRunner.CanCollide=false
	block(dressing,"FoyerConsole",-7,3,-25,5,3.5,1.2,C.wood,Enum.Material.Wood)
	block(dressing,"ConsoleTop",-7,4.9,-25,6,0.35,1.6,C.woodLight,Enum.Material.Wood)
	block(dressing,"FoyerMirror",-7,8,-26,3.2,5,0.25,Color3.fromRGB(65,78,78),Enum.Material.Glass)
	block(dressing,"FallenFrame",6,3,-28,2,2.4,0.2,C.wood,Enum.Material.Wood,8)
	-- Living room: sofa, armchair, coffee table, rug and cold fireplace.
	local livingRug=block(dressing,"LivingRug",-29,1.28,-2,23,0.08,17,Color3.fromRGB(54,49,45),Enum.Material.Fabric); livingRug.CanCollide=false
	block(dressing,"SofaBase",-31,2.5,-5,15,2.4,4,C.wood,Enum.Material.Fabric)
	block(dressing,"SofaBack",-31,4.5,-6.4,15,3,1.1,Color3.fromRGB(74,72,65),Enum.Material.Fabric)
	for _,x in ipairs({-36,-31,-26}) do block(dressing,"SofaCushion",x,3.8,-4.6,4.4,0.7,3,Color3.fromRGB(92,84,73),Enum.Material.Fabric) end
	block(dressing,"CoffeeTable",-29,2.2,3,9,0.6,5,C.woodLight,Enum.Material.Wood)
	for _,x in ipairs({-33,-25}) do block(dressing,"CoffeeLeg",x,1.7,3,0.4,1,0.4,C.wood,Enum.Material.Wood) end
	block(dressing,"Armchair",-42,3,5,4,4,5,Color3.fromRGB(68,68,61),Enum.Material.Fabric,18)
	block(dressing,"Fireplace",-17,5,4,5,8,2,C.plasterDark,Enum.Material.Brick)
	block(dressing,"Mantel",-17,9.4,4,7,0.5,2.8,C.wood,Enum.Material.Wood)
	-- Kitchen and dining: cabinets, counter, fridge and a neglected table.
	block(dressing,"KitchenCounter",29,3,-4,27,3.5,3,C.wood,Enum.Material.Wood)
	block(dressing,"CounterTop",29,4.9,-4,28,0.4,3.8,Color3.fromRGB(67,69,65),Enum.Material.Slate)
	block(dressing,"UpperCabinets",29,9,-31,26,5,2,C.wood,Enum.Material.Wood)
	block(dressing,"Fridge",42,6,-22,5,10,5,Color3.fromRGB(88,91,87),Enum.Material.Metal)
	block(dressing,"DiningTable",28,3,5,13,0.7,7,C.woodLight,Enum.Material.Wood)
	for _,x in ipairs({23,33}) do
		for _,z in ipairs({2,8}) do block(dressing,"DiningChair",x,2.7,z,2.4,3.5,2.4,C.wood,Enum.Material.Wood) end
	end
	block(dressing,"HangingLight",28,15,5,0.7,2,0.7,Color3.fromRGB(68,59,45),Enum.Material.Metal)
	light(dressing,"KitchenPractical",Vector3.new(28,14,5),Color3.fromRGB(187,166,123),0.65,20,false)
	-- Bedroom: bed, rumpled blanket, wardrobe and bedside table.
	local bedroomRug=block(dressing,"BedroomRug",-30,1.28,23,21,0.08,15,Color3.fromRGB(65,58,52),Enum.Material.Fabric); bedroomRug.CanCollide=false
	block(dressing,"BedFrame",-30,2,23,15,1.5,9,C.wood,Enum.Material.Wood)
	block(dressing,"Mattress",-30,3.1,23,14.5,1.1,8,Color3.fromRGB(117,112,101),Enum.Material.Fabric)
	block(dressing,"RumpledBlanket",-30,3.8,25,13,0.5,4,Color3.fromRGB(79,86,82),Enum.Material.Fabric,4)
	for _,x in ipairs({-35,-25}) do block(dressing,"Pillow",x,4,19.8,4,0.7,2.8,Color3.fromRGB(154,147,132),Enum.Material.Fabric) end
	block(dressing,"Wardrobe",-43,8,27,6,14,5,C.wood,Enum.Material.Wood)
	block(dressing,"BedsideTable",-19,3,19,4,4,4,C.woodLight,Enum.Material.Wood)
	block(dressing,"BedsideLamp",-19,5.5,19,1,1.5,1,Color3.fromRGB(105,87,61),Enum.Material.Metal)
	-- Utility/storage: washer, shelving and old boxes.
	block(dressing,"Washer",29,4,23,7,7,6,Color3.fromRGB(76,81,79),Enum.Material.Metal)
	local washerDoor = block(dressing,"WasherDoor",29,4,19.8,4.5,4.5,0.25,Color3.fromRGB(35,44,47),Enum.Material.Glass)
	washerDoor.Shape=Enum.PartType.Cylinder
	washerDoor.Orientation=Vector3.new(90,0,0)
	block(dressing,"StorageShelf",42,7,27,2,12,13,C.wood,Enum.Material.Wood)
	for i=1,3 do block(dressing,"StorageBox",41,3+i*2.6,23,4,2,4,Color3.fromRGB(91,76,59),Enum.Material.Wood) end
	block(dressing,"WaterStain",39,1.3,32,12,0.08,3,Color3.fromRGB(47,56,54),Enum.Material.Slate)

	-- Hiding closet: solid shell with a single mobile-friendly prompt.
	local closet = Instance.new("Model"); closet.Name="HidingCloset"; closet.Parent=interactive
	block(closet,"ClosetBack",0,6,27,7,10,0.6,C.wood,Enum.Material.Wood)
	block(closet,"ClosetLeft",-3.5,6,25,0.6,10,4,C.wood,Enum.Material.Wood)
	block(closet,"ClosetRight",3.5,6,25,0.6,10,4,C.wood,Enum.Material.Wood)
	block(closet,"ClosetTop",0,11,25,7,0.6,4,C.wood,Enum.Material.Wood)
	block(closet,"ClosetDoor",0,6,22.8,6.8,10,0.5,Color3.fromRGB(58,44,36),Enum.Material.Wood)
	local handle=block(closet,"ClosetHandle",2.4,6,22.4,0.25,1.2,0.25,Color3.fromRGB(151,119,65),Enum.Material.Metal)
	-- The hide prompt is mounted on a separate, accessible anchor in front of the closet.
	local promptAnchor=block(closet,"ClosetPromptAnchor",0,5,20.5,1,1,1,Color3.fromRGB(60,50,42),Enum.Material.Wood,0)
	promptAnchor.Transparency=1
	promptAnchor.CanCollide=false
	prompt(promptAnchor,"HidePrompt","Hide / Exit","Closet",0.45)

	-- Exterior approach, overgrown yard, fence, mailbox and bare trees.
	block(yard,"FrontWalk",0,0.08,-68,8,0.16,47,Color3.fromRGB(69,68,62),Enum.Material.Concrete)
	for i=1,8 do
		local z=-87+i*5.8
		block(yard,"BrokenPathStone",math.sin(i*2)*1.2,0.12,z,5.5,0.18,3.5,Color3.fromRGB(91,89,79),Enum.Material.Slate,i*7)
	end
	for _,side in ipairs({-1,1}) do
		for i=0,9 do
			local z=-85+i*10
			block(yard,"FencePost",side*67,3,z,1,6,1,C.wood,Enum.Material.Wood)
			if i<9 then block(yard,"FenceRail",side*67,2.2,z+5,0.5,0.6,10,C.wood,Enum.Material.Wood) end
		end
	end
	block(yard,"MailboxPost",14,3,-73,0.6,6,0.6,C.wood,Enum.Material.Wood)
	block(yard,"Mailbox",14,6,-73,3.5,2,2.2,C.metal,Enum.Material.Metal)
	for _,p in ipairs({{-55,-48,5},{55,-48,6},{-59,34,5},{60,34,7},{-36,-83,4},{38,-87,5}}) do shrub(yard,"Overgrowth",p[1],p[2],p[3]) end
	-- Dead tree silhouettes made from simple low-cost beams.
	for _,x in ipairs({-77,76}) do
		block(yard,"DeadTreeTrunk",x,11,-42,2.4,22,2.4,Color3.fromRGB(48,45,39),Enum.Material.Wood,8)
		block(yard,"DeadTreeBranch",x-4,17,-42,1.1,12,1.1,Color3.fromRGB(48,45,39),Enum.Material.Wood,-38)
		block(yard,"DeadTreeBranch",x+4,18,-42,1.1,13,1.1,Color3.fromRGB(48,45,39),Enum.Material.Wood,42)
		block(yard,"DeadTreeTwig",x-7,21,-42,0.6,7,0.6,Color3.fromRGB(48,45,39),Enum.Material.Wood,35)
	end

	-- Outdoor equipment crate and a true interactable flashlight pickup.
	local crate=Instance.new("Model"); crate.Name="EquipmentCrate"; crate.Parent=interactive
	block(crate,"CrateBody",-9,2,-55,7,4,5,Color3.fromRGB(83,64,46),Enum.Material.Wood)
	block(crate,"CrateLid",-9,4.2,-55,7.4,0.6,5.4,Color3.fromRGB(102,77,54),Enum.Material.Wood)
	local pickup=block(crate,"FlashlightPickup",-9,5.5,-55,1,2.6,1,Color3.fromRGB(48,54,53),Enum.Material.Metal)
	prompt(pickup,"FlashlightPrompt","Take","Flashlight",0.35)
	block(crate,"CrateLabel",-9,3.8,-52.3,3,1,0.12,Color3.fromRGB(163,149,118),Enum.Material.Wood)
	-- Spawn is outside, facing the porch.
	local spawn=Instance.new("SpawnLocation")
	spawn.Name="OutdoorSpawn"
	spawn.Size=Vector3.new(6,1,6)
	spawn.CFrame=CFrame.new(0,0.4,-77)*CFrame.Angles(0,math.rad(180),0)
	spawn.Anchored=true
	spawn.Transparency=1
	spawn.CanCollide=false
	spawn.Neutral=true
	spawn.AllowTeamChangeOnTouch=false
	spawn.Parent=yard

	-- Sparse, low-cost atmosphere and practical lighting.
	local lighting=game:GetService("Lighting")
	lighting.ClockTime=18.25
	lighting.Brightness=3.2
	lighting.Ambient=Color3.fromRGB(160,166,174)
	lighting.OutdoorAmbient=Color3.fromRGB(151,162,176)
	lighting.FogColor=Color3.fromRGB(45,57,66)
	lighting.FogStart=90
	lighting.FogEnd=300
	lighting.ExposureCompensation=0.45
	lighting.EnvironmentDiffuseScale=0.22
	lighting.EnvironmentSpecularScale=0.08
	local atmosphere=lighting:FindFirstChildOfClass("Atmosphere") or Instance.new("Atmosphere")
	atmosphere.Density=0.3
	atmosphere.Offset=0.12
	atmosphere.Color=Color3.fromRGB(153,169,177)
	atmosphere.Decay=Color3.fromRGB(56,66,76)
	atmosphere.Glare=0.04
	atmosphere.Haze=1.8
	atmosphere.Parent=lighting
	local cc=lighting:FindFirstChild("PhantomColorGrade") or Instance.new("ColorCorrectionEffect")
	cc.Name="PhantomColorGrade"
	cc.Brightness=-0.01
	cc.Contrast=0.08
	cc.Saturation=-0.16
	cc.TintColor=Color3.fromRGB(205,213,220)
	cc.Parent=lighting
	local bloom=lighting:FindFirstChild("PhantomBloom") or Instance.new("BloomEffect")
	bloom.Name="PhantomBloom"
	bloom.Intensity=0.16
	bloom.Size=18
	bloom.Threshold=1.8
	bloom.Parent=lighting
	light(architecture,"PorchLantern",Vector3.new(0,12,-45),Color3.fromRGB(192,154,102),0.8,22,false)
	light(architecture,"FoyerLantern",Vector3.new(0,14,-24),Color3.fromRGB(164,171,161),0.32,18,false)
	light(architecture,"HallLantern",Vector3.new(0,14,9),Color3.fromRGB(140,153,157),0.28,17,false)


	-- Low-cost roof seams, corner timber and yard edge stones finish the exterior silhouette.
	local detailFolder=Instance.new("Folder"); detailFolder.Name="DesignRepairDetails"; detailFolder.Parent=house
	for _,roofName in ipairs({"Roof_West","Roof_East"}) do
		local roof=architecture:FindFirstChild(roofName)
		if roof then
			for i=-4,4 do
				local seam=Instance.new("Part"); seam.Name=roofName.."_Rib_"..tostring(i+5)
				seam.Size=Vector3.new(0.18,0.09,74); seam.CFrame=roof.CFrame*CFrame.new(i*5,1.06,0)
				seam.Anchored=true; seam.CanCollide=false; seam.CanTouch=false; seam.CanQuery=false
				seam.CastShadow=false; seam.Material=Enum.Material.Metal; seam.Color=Color3.fromRGB(29,34,35); seam.Parent=detailFolder
			end
		end
	end
	for _,v in ipairs({{-46.2,-34.3},{46.2,-34.3},{-46.2,34.3},{46.2,34.3}}) do
		part(detailFolder,"ExteriorCornerTimber",Vector3.new(0.7,10.4,0.7),CFrame.new(v[1],5.9,v[2]),Color3.fromRGB(55,43,36),Enum.Material.Wood,nil,false)
	end
	for i=1,8 do
		local z=-82+i*8.5
		local p=part(detailFolder,"YardEdgeStone",Vector3.new(2.4,0.22,1.4),CFrame.new((i%2==0 and -1 or 1)*54,0.12,z)*CFrame.Angles(0,math.rad(i*13),0),Color3.fromRGB(62,65,57),Enum.Material.Slate,nil,false)
		p.CastShadow=false
	end

	house:SetAttribute("BuildVersion","Phase2-Blackthorn-HouseDesign-10")
	house:SetAttribute("RoomCount",6)
	house:SetAttribute("InteractivePromptCount",#house:GetDescendants())
		local artPass = workspace:FindFirstChild("BlackthornHouseArtPass")
		if artPass and artPass:IsA("ModuleScript") then
			require(artPass).Build()
		end
		local refinementPass = workspace:FindFirstChild("BlackthornHouseRefinementPass")
		if refinementPass and refinementPass:IsA("ModuleScript") then
			require(refinementPass).Build()
		end
		local ceilingPass = workspace:FindFirstChild("BlackthornHouseCeilingPass")
		if ceilingPass and ceilingPass:IsA("ModuleScript") then
			require(ceilingPass).Build()
		end
		local vignettePass = workspace:FindFirstChild("BlackthornManorVignettePass")
		if vignettePass and vignettePass:IsA("ModuleScript") then
			require(vignettePass).Build()
		end

	return house
end

return Builder