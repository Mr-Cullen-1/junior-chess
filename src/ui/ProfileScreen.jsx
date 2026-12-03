import { useEffect, useRef, useState } from 'react';
import { IdentityPreview, PersonalizationControls } from './Personalization.jsx';
import Brand from './Brand.jsx';
import Icon from './Icon.jsx';
import ViewToggle from './ViewToggle.jsx';
import BoardArtwork from './BoardArtwork.jsx';
import { piecesFor } from './pieces.js';
import { COLLECTIONS, ORIGINAL_BOARD_NAMES } from './collectionCatalog.js';
import { COLLECTION_BOARDS } from './assets/collections.js';
import { BOARD_THEMES, themeVars } from './theme.js';
import { t } from './i18n.js';

function boardName(lang, theme) {
  const name = t(lang, theme.nameKey || ORIGINAL_BOARD_NAMES[theme.id]);
  return theme.plain ? t(lang, 'plainBoard', { name }) : name;
}

function Toggle({ label, value, onChange, setting }) {
  return <button type="button" className={`ch-switch ${value?'is-on':''}`} role="switch" aria-checked={value} data-profile-setting={setting} onClick={()=>onChange(!value)}>
    <span className="ch-switch-text"><strong>{label}</strong></span><span className="ch-knob" aria-hidden="true" />
  </button>;
}

export default function ProfileScreen({ lang, collection, onCollection, themeId, onTheme, uiTheme, onUiTheme, pieceStyle, onPieceStyle, sound, onSound, preferences, onPreferences, identity, onIdentity, onReset, onBack, compact }) {
  const [preview,setPreview]=useState('identity');
  const backRef = useRef(null);
  useEffect(()=>{ backRef.current?.focus(); },[]);
  const pieces = piecesFor(collection,pieceStyle);
  const theme = BOARD_THEMES[themeId];
  const selected = COLLECTIONS.find(c=>c.id===collection) || COLLECTIONS[0];
  return <section className={`ch-profile ${compact?'is-compact':''}`} aria-label={t(lang,'profileTitle')} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();onBack();}}}>
    <header className="ch-profile-nav">
      <Brand /><strong className="ch-brand-title">{t(lang,'appTitle')}</strong>
      <button type="button" className="ch-btn" data-profile="back" aria-label={t(lang,'profileBack')} ref={backRef} onClick={onBack}><Icon name="back" size={18}/><span>{t(lang,'profileBack')}</span></button>
    </header>
    <div className="ch-profile-scroll">
      <div className="ch-profile-heading"><div><span className="ch-profile-eyebrow">{t(lang,'appTitle')}</span><h1>{t(lang,'profileTitle')}</h1><p>{t(lang,'profileSubtitle')}</p></div><Icon name="profile" size={32}/></div>
      <div className="ch-profile-layout">
        <aside className="ch-profile-preview">
          <div className="ch-profile-preview-tabs" role="group" aria-label={t(lang,'profilePreview')}>
            {['identity','board'].map(id=><button type="button" key={id} data-preview-tab={id} aria-pressed={preview===id} className={preview===id?'is-on':''} onClick={()=>setPreview(id)}>{t(lang,id==='identity'?'profileTitle':'profilePreview')}</button>)}
          </div>
          <div hidden={preview!=='identity'}><IdentityPreview lang={lang} identity={identity}/></div>
          <div hidden={preview!=='board'}>
          <div className="ch-profile-preview-heading"><span className="ch-label">{t(lang,'profilePreview')}</span><span className="ch-live-dot" aria-hidden="true"/></div>
          <div className={`ch-preview-board ${theme.artwork?'has-art':''} is-${pieceStyle}`} style={themeVars(themeId,uiTheme)} data-preview-collection={collection} data-preview-board={themeId}>
            <BoardArtwork themeId={themeId}/>
            <div className="ch-preview-grid" aria-hidden="true">{Array.from({length:64},(_,i)=>{
              const row=Math.floor(i/8),col=i%8;
              const type=row===0||row===7?'rnbqkbnr'[col]:row===1||row===6?'p':null;
              const key=type?`${row<2?'b':'w'}${type}`:null;
              return <span key={i} className={(row+col)%2?'is-dark':'is-light'}>{key&&<img src={pieces[key]} alt="" draggable={false}/ >}{preferences.coordinates&&col===0&&<small className="ch-preview-rank">{8-row}</small>}{preferences.coordinates&&row===7&&<small className="ch-preview-file">{'abcdefgh'[col]}</small>}</span>;
            })}</div>
          </div>
          <h2>{t(lang,selected.nameKey)}</h2><p>{boardName(lang,theme)}</p>
          <div className="ch-profile-preview-controls"><ViewToggle lang={lang} value={pieceStyle} onChange={onPieceStyle}/></div>
          </div>
          <div className="ch-profile-note"><Icon name="check" size={16}/><span>{t(lang,'profileLive')}</span></div>
          <p className="ch-profile-session">{t(lang,'profileSession')}</p>
        </aside>
        <div className="ch-profile-options">
          <PersonalizationControls lang={lang} identity={identity} onChange={value=>{onIdentity(value);setPreview('identity');}}/>
          <section className="ch-profile-section" aria-labelledby="ch-collections-title">
            <h2 id="ch-collections-title">{t(lang,'profileCollection')}</h2>
            <div className="ch-collection-grid" role="radiogroup" aria-label={t(lang,'profileCollection')}>
              {COLLECTIONS.map(c=>{
                const imgs=piecesFor(c.id,pieceStyle);
                return <button type="button" key={c.id} className={`ch-collection-card ${collection===c.id?'is-on':''}`} role="radio" aria-checked={collection===c.id} data-collection={c.id} onClick={()=>{onCollection(c.id);setPreview('board');}}>
                  <span className="ch-collection-art" aria-hidden="true">{['wn','wk','bq'].map(k=><img key={k} src={imgs[k]} alt="" draggable={false}/>)}</span>
                  <span className="ch-collection-caption"><strong>{t(lang,c.nameKey)}</strong>{collection===c.id&&<Icon name="check" size={18}/>}</span>
                  <small>{t(lang,c.id==='origins'?'profileOriginal':'profileImported')}</small>
                </button>;
              })}
            </div>
          </section>
          <section className="ch-profile-section" aria-labelledby="ch-boards-title">
            <h2 id="ch-boards-title">{t(lang,'profileBoards')}</h2>
            <div className="ch-board-choice-grid" role="radiogroup" aria-label={t(lang,'profileBoards')}>
              {Object.values(BOARD_THEMES).map(th=><button type="button" key={th.id} role="radio" aria-checked={themeId===th.id} className={`ch-board-choice ${themeId===th.id?'is-on':''}`} data-profile-board={th.id} onClick={()=>{onTheme(th.id);setPreview('board');}}>
                {COLLECTION_BOARDS[th.id]?<img src={COLLECTION_BOARDS[th.id].image} alt="" draggable={false}/>:<span className="ch-board-sample" style={{'--a':th.light,'--b':th.dark,'--rim':th.frame}}/>}
                <span>{boardName(lang,th)}</span>{themeId===th.id&&<Icon name="check" size={16}/ >}
              </button>)}
            </div>
          </section>
          <section className="ch-profile-section">
            <h2>{t(lang,'profilePreferences')}</h2>
            <div className="ch-profile-prefs">
              <div className="ch-profile-appearance"><span className="ch-label">{t(lang,'uiTheme')}</span><div className="ch-seg2" role="radiogroup" aria-label={t(lang,'uiTheme')}>{['dark','light'].map(id=><button type="button" className={`ch-seg2-btn ${uiTheme===id?'is-on':''}`} role="radio" aria-checked={uiTheme===id} data-profile-ui={id} key={id} onClick={()=>onUiTheme(id)}><Icon name={id==='dark'?'moon':'sun'} size={18}/>{t(lang,id==='dark'?'uiDark':'uiLight')}</button>)}</div></div>
              <Toggle label={t(lang,'soundLabel')} value={sound} onChange={onSound} setting="sound"/>
              {['motion','coordinates','legalHints'].map((key,i)=><Toggle key={key} label={t(lang,['profileMotion','profileCoordinates','profileLegal'][i])} value={preferences[key]} onChange={v=>onPreferences({...preferences,[key]:v})} setting={key}/>)}
            </div>
            <button type="button" className="ch-btn ch-profile-reset" data-profile="reset" onClick={onReset}><Icon name="restart" size={18}/>{t(lang,'profileReset')}</button>
          </section>
        </div>
      </div>
    </div>
  </section>;
}
