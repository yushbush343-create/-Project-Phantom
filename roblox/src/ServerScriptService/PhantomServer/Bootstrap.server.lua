--!strict
local services = script.Parent:WaitForChild("Services")
local PlayerLifecycleService = require(services:WaitForChild("PlayerLifecycleService"))
local RemoteService = require(services:WaitForChild("RemoteService"))
PlayerLifecycleService.Start()
RemoteService.Start()
print("[Project Phantom] Server foundation ready.")
