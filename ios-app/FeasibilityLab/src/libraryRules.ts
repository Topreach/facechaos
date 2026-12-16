/** Identical category mapping to Android GameLibraryPanel.category. */
export function gameCategory(id:number):'face'|'sound'|'head'{return id===13?'head':[3,4,8,9,11,12,14].includes(id)?'sound':'face';}
