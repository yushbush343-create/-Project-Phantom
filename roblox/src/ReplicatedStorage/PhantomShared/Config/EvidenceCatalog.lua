--!strict
-- The project memo defines a 21-type evidence vocabulary and distinct
-- five-evidence signatures. Port the canonical vocabulary/signatures here
-- after a dedicated audit; do not infer evidence from ghost appearance.
local EvidenceCatalog = {
	Status = "PendingPort",
	ExpectedEvidenceTypeCount = 21,
	ExpectedSignatureSize = 5,
	RequiresUniqueSignatures = true,
}
return table.freeze(EvidenceCatalog)
