// Metadata is separate from image imports so theme tokens stay usable in pure Node tests.
export const COLLECTIONS = [
  { id:'origins', nameKey:'collectionOrigins' },
  { id:'classic', nameKey:'collectionClassic' },
  { id:'cyborg', nameKey:'collectionCyborg' },
  { id:'knights', nameKey:'collectionKnights' },
  { id:'robotchalar', nameKey:'collectionRobots' },
  { id:'chelovechki', nameKey:'collectionPeople' },
];
const colors = {
  classic:['#F0D9B5','#684326','#402919'], cyborg:['#B4BEC7','#242B35','#171F2B'],
  knights:['#EEDCB3','#252320','#80612E'], robotchalar:['#E2E7DF','#344D55','#669F92'],
  chelovechki:['#FFE8BB','#20696C','#C18624'],
};
export const IMPORTED_BOARD_THEMES = Object.fromEntries(COLLECTIONS.filter(c=>c.id!=='origins').flatMap(c=>['collection','plain'].map(kind=>{
  const [light,dark,frame]=colors[c.id], id=`${kind}-${c.id}`;
  return [id,{id,nameKey:c.nameKey,plain:kind==='plain',light,dark,frame,accent:light,white:'#FFFFFF',black:'#181818',texture:false,coordLight:'#162126',coordDark:'#FFFFFF',artwork:true}];
})));

export const ORIGINAL_BOARD_NAMES = { cream:'themeCream', royal:'themeRoyal', wood:'themeWood', marble:'themeMarble', cyber:'themeCyber' };
