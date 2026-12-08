--!strict
-- Blackthorn House room-ceiling pass.
-- Adds six independent, low-cost room ceilings below the roof structure.
local Pass = {}

local plaster = Color3.fromRGB(111, 106, 94)
local plasterLight = Color3.fromRGB(128, 120, 103)
local timber = Color3.fromRGB(48, 38, 32)
local timberEdge = Color3.fromRGB(78, 58, 43)
local brass = Color3.fromRGB(111, 91, 60)

local function part(parent: Instance, name: string, size: Vector3, cf: CFrame, color: Color3, material: Enum.Material)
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
    p.Parent = parent
    return p
end

local function box(parent: Instance, name: string, x: number, y: number, z: number, sx: number, sy: number, sz: number, color: Color3, material: Enum.Material)
    return part(parent, name, Vector3.new(sx, sy, sz), CFrame.new(x, y, z), color, material)
end

function Pass.Build()
    local house = workspace:FindFirstChild("BlackthornHouse")
    assert(house and house:IsA("Model"), "BlackthornHouse model is required")
    local old = house:FindFirstChild("RoomCeilings")
    if old then old:Destroy() end

    local root = Instance.new("Folder")
    root.Name = "RoomCeilings"
    root:SetAttribute("DesignVersion", "Blackthorn-RoomCeilings-1")
    root.Parent = house

    local rooms = {
        {name="Foyer", x=0, z=-23.5, w=21.5, d=21.5, beams={-6,6}},
        {name="Living", x=-29, z=-11.5, w=33.2, d=44.0, beams={-25,-14,-3,8}},
        {name="Kitchen", x=29, z=-11.5, w=33.2, d=44.0, beams={-25,-14,-3,8}},
        {name="Hall", x=0, z=10.0, w=21.3, d=43.5, beams={-5,6,17,27}},
        {name="Bedroom", x=-29, z=23.0, w=33.2, d=21.5, beams={17,28}},
        {name="Utility", x=29, z=23.0, w=33.2, d=21.5, beams={17,28}},
    }

    local count = 0
    for index, room in ipairs(rooms) do
        local group = Instance.new("Folder")
        group.Name = room.name
        group.Parent = root

        box(group, room.name.."CeilingPanel", room.x, 10.49, room.z, room.w, 0.38, room.d, index % 2 == 0 and plaster or plasterLight, Enum.Material.Plaster)
        count += 1

        local y = 10.22
        box(group, "CorniceFront", room.x, y, room.z-room.d/2+0.24, room.w, 0.34, 0.48, timberEdge, Enum.Material.Wood)
        box(group, "CorniceRear", room.x, y, room.z+room.d/2-0.24, room.w, 0.34, 0.48, timberEdge, Enum.Material.Wood)
        box(group, "CorniceLeft", room.x-room.w/2+0.24, y, room.z, 0.48, 0.34, room.d-0.48, timberEdge, Enum.Material.Wood)
        box(group, "CorniceRight", room.x+room.w/2-0.24, y, room.z, 0.48, 0.34, room.d-0.48, timberEdge, Enum.Material.Wood)
        count += 4

        for _, z in ipairs(room.beams) do
            box(group, "CeilingJoist", room.x, 10.20, z, room.w-0.7, 0.30, 0.34, timber, Enum.Material.Wood)
            count += 1
        end

        local rose = part(group, "CeilingRose", Vector3.new(2.1, 0.10, 2.1), CFrame.new(room.x, 10.25, room.z), brass, Enum.Material.Metal)
        rose.Shape = Enum.PartType.Cylinder
        count += 1
    end

    root:SetAttribute("RoomCount", #rooms)
    root:SetAttribute("PartCount", count)
    house:SetAttribute("CeilingVersion", "Blackthorn-RoomCeilings-1")
    house:SetAttribute("BuildVersion", "Phase2-Blackthorn-HouseDesign-10")
    return {version="Blackthorn-RoomCeilings-1", rooms=#rooms, parts=count}
end

return Pass
