/** Identical category mapping to Android GameLibraryPanel.category. */
export function gameCategory(id:number):'face'|'sound'|'head'|'quiz'{return id===13?'head':id>=15?'quiz':[3,4,8,9,11,12,14].includes(id)?'sound':'face';}
