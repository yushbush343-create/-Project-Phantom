--!strict
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local HUDController = {}
function HUDController.Start()
	local playerGui = Players.LocalPlayer:WaitForChild("PlayerGui")
	local remotes = ReplicatedStorage:WaitForChild("PhantomShared"):WaitForChild("Remotes")
	local request = remotes:WaitForChild("InvestigationRequest") :: RemoteEvent
	local update = remotes:WaitForChild("InvestigationUpdate") :: RemoteEvent

	local screen = Instance.new("ScreenGui")
	screen.Name = "PhantomHUD"
	screen.ResetOnSpawn = false
	screen.DisplayOrder = 20
	screen.Parent = playerGui

	local panel = Instance.new("Frame")
	panel.Name = "StatusPanel"
	panel.Position = UDim2.fromOffset(24, 24)
	panel.Size = UDim2.fromOffset(310, 76)
	panel.BackgroundColor3 = Color3.fromRGB(13, 17, 22)
	panel.BackgroundTransparency = 0.12
	panel.BorderSizePixel = 0
	panel.Parent = screen
	local corner = Instance.new("UICorner")
	corner.CornerRadius = UDim.new(0, 8)
	corner.Parent = panel
	local stroke = Instance.new("UIStroke")
	stroke.Color = Color3.fromRGB(114, 139, 151)
	stroke.Transparency = 0.45
	stroke.Parent = panel

	local title = Instance.new("TextLabel")
	title.BackgroundTransparency = 1
	title.Position = UDim2.fromOffset(14, 9)
	title.Size = UDim2.new(1, -28, 0, 20)
	title.Font = Enum.Font.GothamBold
	title.Text = "PROJECT PHANTOM"
	title.TextColor3 = Color3.fromRGB(218, 226, 228)
	title.TextSize = 13
	title.TextXAlignment = Enum.TextXAlignment.Left
	title.Parent = panel

	local status = Instance.new("TextLabel")
	status.Name = "Status"
	status.BackgroundTransparency = 1
	status.Position = UDim2.fromOffset(14, 34)
	status.Size = UDim2.new(1, -28, 0, 24)
	status.Font = Enum.Font.Gotham
	status.Text = "CONNECTING TO INVESTIGATION..."
	status.TextColor3 = Color3.fromRGB(158, 180, 185)
	status.TextSize = 11
	status.TextXAlignment = Enum.TextXAlignment.Left
	status.Parent = panel

	update.OnClientEvent:Connect(function(message)
		if typeof(message) ~= "table" or message.type ~= "Snapshot" then return end
		if typeof(message.message) == "string" then status.Text = string.upper(message.message) end
	end)
	request:FireServer({ action = "RequestSnapshot" })
end
return HUDController
