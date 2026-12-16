// Each costume has its own fabric weight, lag, and release. All values
// influence the garment vertices only, never the actor or game state.
export const COAT_STYLE=Object.freeze({
 shroud:Object.freeze({drag:.74,turn:.65,kick:.74,settle:6,lag:5,bias:.39,release:.17,fray:.66,pleat:.38}),
 small:Object.freeze({drag:.38,turn:.37,kick:1.08,settle:15,lag:13,bias:.13,release:.07,fray:.51,pleat:.27}),
 heavy:Object.freeze({drag:.79,turn:1.04,kick:1.25,settle:8,lag:5,bias:.67,release:.25,fray:1.25,pleat:.76}),
 stoop:Object.freeze({drag:1.12,turn:.76,kick:.88,settle:4.8,lag:4,bias:-.78,release:.29,fray:.96,pleat:.94}),
 rainwatch:Object.freeze({drag:1.41,turn:1.35,kick:1.01,settle:5.7,lag:4.7,bias:.50,release:.32,fray:.80,pleat:.64}),
 cinder:Object.freeze({drag:.66,turn:.63,kick:1.27,settle:13.5,lag:9,bias:-.53,release:.14,fray:1.02,pleat:.53}),
 groundskeeper:Object.freeze({drag:.92,turn:.80,kick:1.13,settle:7.4,lag:6,bias:-.39,release:.20,fray:1.37,pleat:.89}),
 drifter:Object.freeze({drag:1.37,turn:1.15,kick:.72,settle:4.2,lag:3.6,bias:.29,release:.42,fray:.77,pleat:.99}),
 'night-porter':Object.freeze({drag:.51,turn:.39,kick:.51,settle:11,lag:11,bias:.20,release:.10,fray:.22,pleat:.31}),
 warped:Object.freeze({drag:1.02,turn:.97,kick:1.23,settle:7.1,lag:8.2,bias:.87,release:.24,fray:1.10,pleat:.74})
});
