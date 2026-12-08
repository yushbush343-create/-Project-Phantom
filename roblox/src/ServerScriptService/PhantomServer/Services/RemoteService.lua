--!strict
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Players = game:GetService("Players")
local RemoteService = {}
local requestTimes: {[Player]: {number}} = {}
local ALLOWED_ACTIONS = { RequestSnapshot = true }

local function getRemoteFolder(): Folder
	local shared = ReplicatedStorage:WaitForChild("PhantomShared")
	local remotes = shared:FindFirstChild("Remotes")
	if not remotes then
		remotes = Instance.new("Folder")
		remotes.Name = "Remotes"
		remotes.Parent = shared
	end
	return remotes :: Folder
end

local function getOrCreateRemote(parent: Instance, name: string): RemoteEvent
	local existing = parent:FindFirstChild(name)
	if existing and existing:IsA("RemoteEvent") then return existing end
	if existing then existing:Destroy() end
	local remote = Instance.new("RemoteEvent")
	remote.Name = name
	remote.Parent = parent
	return remote
end

local function allowRequest(player: Player, now: number): boolean
	local history = requestTimes[player] or {}
	local recent = {}
	for _, timestamp in history do
		if now - timestamp < 1 then table.insert(recent, timestamp) end
	end
	if #recent >= 8 then
		requestTimes[player] = recent
		return false
	end
	table.insert(recent, now)
	requestTimes[player] = recent
	return true
end

function RemoteService.Start()
	local remotes = getRemoteFolder()
	local request = getOrCreateRemote(remotes, "InvestigationRequest")
	local update = getOrCreateRemote(remotes, "InvestigationUpdate")
	request.OnServerEvent:Connect(function(player, payload)
		if typeof(payload) ~= "table" then return end
		if not allowRequest(player, os.clock()) then return end
		local action = payload.action
		if typeof(action) ~= "string" or not ALLOWED_ACTIONS[action] then return end
		if action == "RequestSnapshot" then
			update:FireClient(player, {
				type = "Snapshot",
					phase = "Lobby",
					message = "Investigation systems initializing.",
			})
		end
	end)
	Players.PlayerRemoving:Connect(function(player) requestTimes[player] = nil end)
end
return RemoteService
