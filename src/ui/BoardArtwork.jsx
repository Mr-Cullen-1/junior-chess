import { COLLECTION_BOARDS } from './assets/collections.js';

export default function BoardArtwork({ themeId, flipped = false }) {
  const art = COLLECTION_BOARDS[themeId];
  if (!art) return null;
  const [left, top, right, bottom] = art.bounds;
  const plain = left === 0;
  const style = plain ? { backgroundImage:`url(${art.image})` } : {
    borderImageSource:`url(${art.image})`,
    borderImageSlice:`${top*100}% ${(1-right)*100}% ${(1-bottom)*100}% ${left*100}% fill`,
  };
  return <span aria-hidden="true" className={`ch-board-art ${plain?'is-plain':''} ${flipped?'is-flipped':''}`} style={style} />;
}
