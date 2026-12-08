--!strict
-- Server-authoritative, distance-checked interactions for Blackthorn House.
local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local house = workspace:WaitForChild("BlackthornHouse")
local interactive = house:WaitForChild("Interactive")

local hiddenState: {[Player]: any} = {}
local doorBusy: {[Model]: boolean} = {}
local closetOccupant: Player? = nil
local lastHideToggle: {[Player]: number} = {}

local function withinRange(player: Player, target: BasePart, range: number): boolean
	local character = player.Character
	local root = character and character:FindFirstChild("HumanoidRootPart")
	return root ~= nil and (root.Position - target.Position).Magnitude <= range
end

local function toggleDoor(prompt: ProximityPrompt, player: Player)
	local leaf = prompt.Parent
	if not leaf or not leaf:IsA("BasePart") or not withinRange(player, leaf, 13) then return end
	local model = leaf.Parent
	if not model or not model:IsA("Model") or doorBusy[model] then return end
	doorBusy[model] = true
	local open = model:GetAttribute("Open") == true
	local startPivot = model:GetPivot()
	-- An open leaf must not remain a pathfinding/collision blocker in its doorway.
	leaf.CanCollide = false
	local targetPivot = startPivot * CFrame.Angles(0, math.rad(open and -82 or 82), 0)
	local driver = Instance.new("CFrameValue")
	driver.Value = startPivot
	local connection = driver:GetPropertyChangedSignal("Value"):Connect(function()
		if model.Parent then model:PivotTo(driver.Value) end
	end)
	local tween = TweenService:Create(driver, TweenInfo.new(0.45, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut), {Value = targetPivot})
	tween:Play()
	tween.Completed:Wait()
	connection:Disconnect()
	driver:Destroy()
	model:SetAttribute("Open", not open)
	leaf.CanCollide = open -- closed after this toggle only when it was open
	prompt.ActionText = if open then "Open" else "Close"
	doorBusy[model] = nil
end

local function restoreHidden(player: Player)
	local state = hiddenState[player]
	if not state then return end
	local character = player.Character
	if character and character.Parent then
		for partInstance, values in pairs(state.parts) do
			if partInstance.Parent then
				partInstance.Transparency = values.transparency
				partInstance.CanCollide = values.canCollide
			end
		end
		local root = character:FindFirstChild("HumanoidRootPart")
		if root and root:IsA("BasePart") then
			root.Anchored = false
			if state.originalRootCFrame then root.CFrame = state.originalRootCFrame end
		end
		for closetPart, canCollide in pairs(state.closetParts or {}) do
			if closetPart.Parent then closetPart.CanCollide = canCollide end
		end
		closetOccupant = nil
		local humanoid = character:FindFirstChildOfClass("Humanoid")
		if humanoid then
			humanoid.WalkSpeed = state.walkSpeed
			humanoid.JumpPower = state.jumpPower
			humanoid.AutoRotate = state.autoRotate
		end
		-- Root CFrame restoration above is the authoritative exit teleport.
		character:SetAttribute("PhantomHidden", false)
		character:SetAttribute("PhantomSafe", false)
	end
	player:SetAttribute("PhantomHidden", false)
	hiddenState[player] = nil
end

local function toggleHide(prompt: ProximityPrompt, player: Player)
	local handle = prompt.Parent
	if not handle or not handle:IsA("BasePart") or not withinRange(player, handle, 13) then return end
	local now = os.clock()
	if now - (lastHideToggle[player] or 0) < 1.0 then return end
	lastHideToggle[player] = now
	if hiddenState[player] then
		restoreHidden(player)
		prompt.ActionText = "Hide / Exit"
		return
	end
	local character = player.Character
	local humanoid = character and character:FindFirstChildOfClass("Humanoid")
	local root = character and character:FindFirstChild("HumanoidRootPart")
	if not character or not humanoid or not root or humanoid.Health <= 0 then return end
	if closetOccupant and closetOccupant ~= player then return end
	closetOccupant = player
	local closetParts = {}
	for _, closetPart in ipairs(house.Interactive.HidingCloset:GetDescendants()) do
		if closetPart:IsA("BasePart") then
			closetParts[closetPart] = closetPart.CanCollide
			closetPart.CanCollide = false
		end
	end
	local originalRootCFrame = root.CFrame
	local parts = {}
	for _, item in ipairs(character:GetDescendants()) do
		if item:IsA("BasePart") then
			parts[item] = {transparency = item.Transparency, canCollide = item.CanCollide}
			item.Transparency = 1
			item.CanCollide = false
		end
	end
	hiddenState[player] = {
		parts = parts,
			closetParts = closetParts,
		originalRootCFrame = originalRootCFrame,
		walkSpeed = humanoid.WalkSpeed,
		jumpPower = humanoid.JumpPower,
		autoRotate = humanoid.AutoRotate,
	}
	humanoid.WalkSpeed = 0
	humanoid.JumpPower = 0
	humanoid.AutoRotate = false
	pcall(function() root:SetNetworkOwner(nil) end)
	local closetPivot = house.Interactive.HidingCloset:GetPivot()
	root.CFrame = closetPivot * CFrame.new(0, -1.65, 1.55)
	root.Anchored = true
	character:SetAttribute("PhantomHidden", true)
	character:SetAttribute("PhantomSafe", true)
	player:SetAttribute("PhantomHidden", true)
	prompt.ActionText = "Hide / Exit"
end

local function giveFlashlight(player: Player, prompt: ProximityPrompt)
	local pickup = prompt.Parent
	if not pickup or not pickup:IsA("BasePart") or not withinRange(player, pickup, 13) then return end
	local backpack = player:FindFirstChildOfClass("Backpack")
	if not backpack then return end
	if backpack:FindFirstChild("Flashlight") or (player.Character and player.Character:FindFirstChild("Flashlight")) then return end
	local tool = Instance.new("Tool")
	tool.Name = "Flashlight"
	tool.ToolTip = "A battered field flashlight. Click or tap to toggle the beam."
	tool.RequiresHandle = true
	tool.CanBeDropped = true
	local handle = Instance.new("Part")
	handle.Name = "Handle"
	handle.Size = Vector3.new(0.45, 1.7, 0.45)
	handle.Color = Color3.fromRGB(42, 48, 48)
	handle.Material = Enum.Material.Metal
	handle.CanCollide = false
	handle.Massless = true
	handle.Parent = tool
	local lens = Instance.new("Part")
	lens.Name = "Lens"
	lens.Shape = Enum.PartType.Ball
	lens.Size = Vector3.new(0.48, 0.28, 0.48)
	lens.Color = Color3.fromRGB(177, 169, 139)
	lens.Material = Enum.Material.Glass
	lens.CanCollide = false
	lens.Massless = true
	lens.Parent = tool
	local weld = Instance.new("WeldConstraint")
	weld.Part0 = handle
	weld.Part1 = lens
	weld.Parent = handle
	lens.CFrame = handle.CFrame * CFrame.new(0, 0.9, 0)
	local beam = Instance.new("SpotLight")
	beam.Name = "Beam"
	beam.Face = Enum.NormalId.Top
	beam.Angle = 62
	beam.Range = 48
	beam.Brightness = 2.2
	beam.Shadows = false
	beam.Enabled = false
	beam.Parent = handle
	tool.Activated:Connect(function()
		beam.Enabled = not beam.Enabled
	end)
	tool.Parent = backpack
	prompt.ActionText = "Take"
end

for _, item in ipairs(interactive:GetDescendants()) do
	if item:IsA("ProximityPrompt") then
		if item.Name == "DoorPrompt" then
			item.Triggered:Connect(function(player) toggleDoor(item, player) end)
		elseif item.Name == "HidePrompt" then
			item.Triggered:Connect(function(player) toggleHide(item, player) end)
		elseif item.Name == "FlashlightPrompt" then
			item.Triggered:Connect(function(player) giveFlashlight(player, item) end)
		end
	end
end

Players.PlayerRemoving:Connect(function(player)
	local state = hiddenState[player]
	if state then
		for closetPart, canCollide in pairs(state.closetParts or {}) do
			if closetPart.Parent then closetPart.CanCollide = canCollide end
		end
	end
	if closetOccupant == player then closetOccupant = nil end
	lastHideToggle[player] = nil
	hiddenState[player] = nil
end)
local function bindPlayer(player: Player)
	player:SetAttribute("PhantomHidden", false)
	player.CharacterAdded:Connect(function(character)
		local state = hiddenState[player]
		if state then
			for closetPart, canCollide in pairs(state.closetParts or {}) do
				if closetPart.Parent then closetPart.CanCollide = canCollide end
			end
			if closetOccupant == player then closetOccupant = nil end
		end
		hiddenState[player] = nil
		lastHideToggle[player] = nil
		player:SetAttribute("PhantomHidden", false)
		character:SetAttribute("PhantomHidden", false)
		character:SetAttribute("PhantomSafe", false)
	end)
	if player.Character then
		player.Character:SetAttribute("PhantomHidden", false)
		player.Character:SetAttribute("PhantomSafe", false)
	end
end

for _, player in ipairs(Players:GetPlayers()) do bindPlayer(player) end
Players.PlayerAdded:Connect(bindPlayer)
print("[Project Phantom] Blackthorn interactions ready.")