--!strict
local controllers = script.Parent:WaitForChild("Controllers")
local HUDController = require(controllers:WaitForChild("HUDController"))
HUDController.Start()
print("[Project Phantom] Client foundation ready.")
