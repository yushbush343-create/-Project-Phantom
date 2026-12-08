--!strict
local Players = game:GetService("Players")
local PlayerLifecycleService = {}
function PlayerLifecycleService.Start()
	Players.PlayerAdded:Connect(function(player)
		player:SetAttribute("PhantomReady", true)
	end)
	for _, player in Players:GetPlayers() do
		player:SetAttribute("PhantomReady", true)
	end
end
return PlayerLifecycleService
