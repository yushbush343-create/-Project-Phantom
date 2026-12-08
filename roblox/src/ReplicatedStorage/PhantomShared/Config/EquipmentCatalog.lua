--!strict
-- Approved free starter equipment roster. Tool behavior and 3D assets are
-- intentionally not stubbed as completed gameplay.
local EquipmentCatalog = {
	StarterItems = {
		"EMFReader", "UVLight", "Thermometer", "MotionSensor", "SpiritBox",
		"Flashlight", "LaserProjector", "SpiritWritingBook", "VideoCamera",
	},
	BaseInventorySlots = 4,
	BackpackInventorySlots = 8,
}
return table.freeze(EquipmentCatalog)
