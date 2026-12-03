import { PERSONALIZATION } from './assets/personalization.js';
import { COLLECTIONS } from './collectionCatalog.js';
import { t } from './i18n.js';
import Icon from './Icon.jsx';

export const DEFAULT_IDENTITY = { name:'', avatar:'robotchalar-avatar-1', frame:'', cover:'robotchalar-cover', medal:'' };
const themeKey = id => COLLECTIONS.find(c=>c.id===id)?.nameKey;

export function ProfileAvatar({ identity, className='' }) {
  const avatar=PERSONALIZATION[identity.avatar], frame=PERSONALIZATION[identity.frame];
  const size=frame?Math.min(.8,frame.hole*2+.1)*100:86;
  return <span className={`ch-person-avatar ${className}`} style={{'--portrait-size':`${size}%`}} aria-hidden="true">
    {avatar&&<img className="ch-person-portrait" src={avatar.image} alt="" draggable={false}/>}
    {frame&&<img className="ch-person-frame" src={frame.image} alt="" draggable={false}/>}
  </span>;
}

export function IdentityPreview({ lang, identity }) {
  const cover=PERSONALIZATION[identity.cover],medal=PERSONALIZATION[identity.medal];
  return <div className="ch-identity-card">
    {cover&&<img className="ch-identity-cover" src={cover.image} alt="" draggable={false}/>}
    <div className="ch-identity-main"><ProfileAvatar identity={identity}/><h2>{identity.name.trim()||t(lang,'profilePlayer')}</h2><p>{t(lang,'profilePersonal')}</p>
      {medal&&<div className="ch-identity-medal"><img src={medal.image} alt=""/><div><strong>{t(lang,themeKey(medal.theme))}</strong><span>{t(lang,'profileMedalDecoration')}</span></div></div>}
    </div>
  </div>;
}

export function PersonalizationControls({ lang, identity, onChange }) {
  const patch=p=>onChange({...identity,...p});
  return <section className="ch-profile-section ch-personalization" aria-label={t(lang,'profilePersonal')}>
    <h2>{t(lang,'profilePersonal')}</h2>
    <label className="ch-profile-name-field"><span className="ch-label">{t(lang,'profileName')}</span><input className="ch-input" data-profile-name value={identity.name} maxLength={28} placeholder={t(lang,'profilePlayer')} onChange={e=>patch({name:e.target.value})}/></label>
    {['avatars','frames','covers','medals'].map((category,i)=>{
      const key=['avatar','frame','cover','medal'][i],label=t(lang,['profileAvatars','profileFrames','profileCovers','profileMedals'][i]);
      return <fieldset className={`ch-personalization-group is-${category}`} key={category}><legend>{label}</legend><div className="ch-personalization-choices" role="radiogroup" aria-label={label}>
        {Object.values(PERSONALIZATION).filter(a=>a.category===category).map(a=><button key={a.id} type="button" role="radio" aria-checked={identity[key]===a.id} aria-label={`${t(lang,themeKey(a.theme))}${category==='avatars'?` ${a.id.endsWith('2')?'2':'1'}`:''}`} data-personalization={a.id} className={`ch-personalization-choice ${identity[key]===a.id?'is-on':''}`} onClick={()=>patch({[key]:a.id})}>
          <img src={a.image} alt="" draggable={false}/>{identity[key]===a.id&&<span className="ch-personalization-check"><Icon name="check" size={12}/></span>}
        </button>)}
        {(key==='frame'||key==='medal')&&<button type="button" role="radio" aria-checked={!identity[key]} data-personalization={`none-${key}`} className={`ch-personalization-choice ch-personalization-none ${!identity[key]?'is-on':''}`} onClick={()=>patch({[key]:''})}><Icon name="close" size={20}/><span>{t(lang,key==='frame'?'profileNone':'profileRemoveMedal')}</span></button>}
      </div></fieldset>;
    })}
    <p className="ch-personalization-caption">{t(lang,'profileCosmeticNote')}</p>
  </section>;
}
