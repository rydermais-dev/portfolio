import { useId } from 'react';

// A deterministic illustration for entries without an editorial cover.
export function JournalArtwork({ seed = '' }: { seed?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const hash = [...seed].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 0);
  const key = seed.toLowerCase();
  const variant = /hello|lorem|404|blood/.test(key) ? 0 : /electron/.test(key) ? 2 : hash % 3;
  const palettes = [
    ['#17142f','#40336e','#a58afa','#76c9ed'],
    ['#191b37','#343e79','#9299ff','#e2a6df'],
    ['#201431','#543569','#d59af2','#8caeff'],
  ];
  const [dark, mid, light, accent] = palettes[variant];
  const ref = (name: string) => 'url(#' + id + name + ')';
  return <svg className="journal-artwork" viewBox="0 0 720 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={id+'base'} x2="1" y2="1"><stop stopColor={dark}/><stop offset=".56" stopColor={mid}/><stop offset="1" stopColor={dark}/></linearGradient>
      <radialGradient id={id+'glow'}><stop stopColor={light} stopOpacity=".46"/><stop offset="1" stopColor={light} stopOpacity="0"/></radialGradient>
      <linearGradient id={id+'glass'} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#7771bb"/><stop offset=".48" stopColor="#39355f"/><stop offset="1" stopColor="#211d43"/></linearGradient>
      <linearGradient id={id+'edge'} x2="1" y2="1"><stop stopColor="#e4d9ff"/><stop offset=".5" stopColor={light}/><stop offset="1" stopColor="#60528e"/></linearGradient>
      <pattern id={id+'dots'} width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.15" fill="#e7dfff" opacity=".25"/></pattern>
    </defs>
    <path fill={ref('base')} d="M0 0h720v480H0z"/>
    <ellipse cx="440" cy="205" rx="330" ry="230" fill={ref('glow')}/>
    <path fill={ref('dots')} d="M0 0h720v480H0z"/>
    <g fill="none" stroke={light} opacity=".25" strokeWidth="1.4">
      <ellipse cx="365" cy="242" rx="300" ry="116" transform="rotate(-22 365 242)"/>
      <ellipse cx="365" cy="242" rx="324" ry="132" transform="rotate(-22 365 242)"/>
      <path d="M0 386L720 104M0 420L720 138" opacity=".55"/>
    </g>
    <g transform="translate(128 115) skewY(-8)">
      <rect x="24" y="36" width="412" height="252" rx="25" fill="#100f29" opacity=".5"/>
      <rect x="14" y="20" width="412" height="252" rx="25" fill={mid} stroke={light} strokeOpacity=".62" strokeWidth="2"/>
      <rect width="412" height="252" rx="25" fill={ref('glass')} stroke={ref('edge')} strokeWidth="2.5"/>
      <path d="M1 49h410" stroke="#d3c5ff" strokeOpacity=".35" strokeWidth="2"/>
      <g fill={light}><circle cx="24" cy="25" r="5"/><circle cx="42" cy="25" r="5" opacity=".75"/><circle cx="60" cy="25" r="5" opacity=".5"/></g>
      {variant === 0 ? <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="9">
        <path d="m64 101 25 21-25 21m43 0h30" stroke={accent}/>
        <path d="M166 105h153M166 130h105M64 181h214M64 205h150" stroke={light} opacity=".8"/>
      </g> : variant === 1 ? <g fill="none" stroke={accent} strokeWidth="6" strokeLinecap="round">
        <path d="M64 188l65-64 62 29 65-74 80 48"/><circle cx="129" cy="124" r="9" fill={light}/><circle cx="256" cy="79" r="9" fill={light}/>
        <path d="M64 211h276" opacity=".5"/>
      </g> : <g fill="none" stroke={light} strokeWidth="6" strokeLinejoin="round">
        <path d="m80 116 58-30 58 30-58 30z m0 23 58 30 58-30 m-116 23 58 30 58-30"/>
        <path d="M226 109h112m-112 25h83m-83 25h100" stroke={accent} strokeLinecap="round"/>
      </g>}
    </g>
    <circle cx="602" cy="105" r="5" fill={accent}/><circle cx="102" cy="348" r="3" fill={light}/>
    <path d="m584 333 12 7-12 7-12-7z" fill={light} opacity=".85"/>
  </svg>;
}
