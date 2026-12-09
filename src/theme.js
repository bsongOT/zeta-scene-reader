const SceneTheme = {
  page: String.raw`
    [data-zsr-source] { display: none !important; }
    [data-zsr-shell] { background: none !important; box-shadow: none !important; }
    [data-zsr-inline] { display: block; position: relative; isolation: isolate; max-width: 100%; min-width: min(168px, 100%); }
    [data-zsr-wound="anchor"] { position: relative; }
    [data-zsr-wound]::after {
      content: ""; position: absolute; z-index: 1; pointer-events: none;
      inset-block-start: -8px; inset-inline-start: 11%; width: min(66px, 35%); height: 19px;
      transform-origin: 42% 38%;
      background:
        radial-gradient(ellipse 2px 4px at 72% 70%, #691c29 92%, transparent),
        radial-gradient(ellipse 3px 6px at 39% 66%, #76202d 93%, transparent),
        radial-gradient(ellipse 13px 4px at 40% 40%, #a6404b 25%, #791e2e 86%, transparent),
        radial-gradient(ellipse 21px 4px at 49% 45%, #711e2b 82%, transparent),
        radial-gradient(ellipse 3px 2px at 88% 37%, #8c3340 94%, transparent);
    }
    [data-zsr-wound][data-zsr-shell]::after { inset-block-start: calc(var(--zsr-wound-inset, 0px) - 9px); }
    @media (prefers-reduced-motion: no-preference) {
      [data-zsr-wound]::after { animation: zsr-stain-land .42s cubic-bezier(.22,.77,.32,1); }
    }
    @keyframes zsr-stain-land {
      0% { transform: translateY(-7px) scale(.62, .89); opacity: .55; }
      45% { transform: translateY(1px) scale(1.12, .83); }
      100% { transform: none; opacity: 1; }
    }
  `,
  inline: String.raw`
    :host { color: #f2eeee; }
    * { box-sizing: border-box; }
    .scene { position: relative; isolation: isolate; padding: 4px 9px; min-height: 1.35em; visibility: hidden; }
    .scene[data-ready] { visibility: visible; }
    .skin { position: absolute; z-index: -1; inset: -13px -15px -12px; width: calc(100% + 30px); height: calc(100% + 25px); pointer-events: none; }
    .wash { position: absolute; z-index: -1; inset: -1px -3px 0; pointer-events: none; border: 1px solid transparent; border-radius: 18px; }
    .lines { display: grid; gap: .47em; }
    .line { padding: 0; margin: 0; font: inherit; overflow-wrap: anywhere; white-space: pre-wrap; }
    .ink { display: block; transform-origin: left center; }
    .tail-join { display: inline-block; white-space: nowrap; }
    .line[data-kind="action"] { opacity: .76; font-style: italic; }
    [data-effect="whisper"] .line[data-incoming]:not([data-kind="action"]) { opacity: .86; }
    @media (prefers-reduced-motion: no-preference) {
      .ink[data-voice="action"] { animation: direction-in .46s cubic-bezier(.2,.76,.34,1); }
      .ink[data-voice="hesitation"], .ink[data-voice="shy"] { animation: hold-in .58s ease-out; }
      .ink[data-voice="whisper"], .ink[data-voice="fear"] { animation: breath-in .44s ease-out; }
      .ink[data-voice="surprise"], .ink[data-voice="urgency"] { animation: stress-in .31s cubic-bezier(.2,.72,.25,1); }
      .ink[data-voice="quiet-shock"] { animation: quiet-ink .44s cubic-bezier(.17,.78,.35,1); }
      .ink[data-voice="idea"], .ink[data-voice="joy"] { animation: lift-in .38s ease-out; }
      .ink[data-voice="sad"], .ink[data-voice="relief"] { animation: settle-in .58s ease-out; }
      .ink[data-voice="resolve"] { animation: firm-in .32s ease-out; }
      .ink[data-voice="anger"] { animation: anger-in .36s cubic-bezier(.16,.82,.28,1); }
      .tail-join { transform-origin: left bottom; animation: tail-dock .44s linear; }
      .ink[data-voice="argument"] { animation: argument-in .24s ease-out; }
      .ink[data-voice="approach"] { animation: approach-in .3s cubic-bezier(.14,.83,.28,1); }
      .ink[data-voice="scoff"] { animation: scoff-in .49s ease-out; }
      .ink[data-voice="shrug"] { animation: shrug-in .59s ease-in-out; }
      .ink[data-voice="nod"] { animation: nod-in .59s ease-in-out; }
      .ink[data-voice="shake"] { animation: shake-in .5s ease-in-out; }
      .ink[data-voice="wave"] { animation: wave-in .71s ease-in-out; }
      .ink[data-voice="clap"] { animation: clap-in .74s ease-out; }
      .ink[data-voice="smile"] { animation: smile-in 1.15s ease-in-out; }
      .scene[data-accent="surprise"] { animation: pop .55s cubic-bezier(.2,.8,.3,1.3); }
      .scene[data-accent="surprise"] .wash { animation: spark .55s ease-out; }
      .scene[data-accent="quiet-shock"] { animation: recoil .61s cubic-bezier(.2,.72,.36,1); }
      .scene[data-accent="quiet-shock"] .wash { animation: quiet-spark .61s ease-out; }
      .scene[data-accent="idea"] { animation: pop .5s ease-out; }
      .scene[data-accent="idea"] .wash { animation: glow 1.3s ease-out; }
      .scene[data-accent="shy"] { animation: shy .7s ease-out; }
      .scene[data-accent="shy"] .wash { animation: blush .7s ease-out; }
      .scene[data-accent="joy"] { animation: pop .45s ease-out 2; }
      .scene[data-accent="joy"] .wash { animation: cheer .9s ease-out; }
    }
    @keyframes direction-in {
      from { opacity: .38; transform: matrix(1, 0, 0, 1, 0, 3); }
      to { opacity: 1; transform: none; }
    }
    @keyframes hold-in {
      0% { opacity: .55; transform: matrix(.91, 0, .09, .95, 0, 1.4); }
      46% { opacity: .9; transform: matrix(.97, 0, .025, 1, 0, .35); }
      100% { opacity: 1; transform: none; }
    }
    @keyframes breath-in {
      from { opacity: .64; transform: matrix(.965, 0, .038, .97, -.5, 1); }
      to { opacity: 1; transform: none; }
    }
    @keyframes stress-in {
      0% { transform: matrix(.94, 0, -.12, .93, 0, 1); }
      34% { transform: matrix(1.045, 0, -.044, 1.10, 0, -1.3); }
      100% { transform: none; }
    }
    @keyframes quiet-ink {
      0% { transform: translateY(1px) scale(.965,.93); }
      30% { transform: translateY(-.9px) scale(1.018,1.055); }
      100% { transform: none; }
    }
    @keyframes lift-in {
      0% { opacity: .79; transform: matrix(.99, 0, .08, .96, 0, 1.5); }
      37% { opacity: 1; transform: matrix(1.025, 0, .02, 1.04, 0, -1.5); }
      100% { transform: none; }
    }
    @keyframes settle-in {
      from { opacity: .68; transform: matrix(.975, 0, .02, .94, 0, 2.2); }
      to { opacity: 1; transform: none; }
    }
    @keyframes firm-in {
      from { transform: matrix(.97, 0, -.07, 1.065, 0, -1); }
      to { transform: none; }
    }
    @keyframes tail-dock {
      0% { transform: translateX(-.48em) skewX(-8deg); animation-timing-function: cubic-bezier(.08,.56,.31,.97); }
      37% { transform: translateX(.34em) skewX(-24deg) scale(1.04,.91); animation-timing-function: ease-out; }
      54% { transform: translateX(.31em) skewX(-17deg) scale(.99,.96); animation-timing-function: cubic-bezier(.25,.85,.41,1); }
      76% { transform: translateX(-.085em) skewX(7deg); animation-timing-function: ease-out; }
      100% { transform: none; }
    }
    @keyframes anger-in {
      0% { transform: translateX(-2px) skewX(-8deg) scale(1.05,1.12); }
      44% { transform: translateX(.8px) skewX(-1deg) scale(1,.985); }
      100% { transform: none; }
    }
    @keyframes argument-in {
      0% { transform: skewX(-6deg) translateX(-2px) scale(1.02, 1.12); }
      100% { transform: none; }
    }
    @keyframes approach-in {
      0% { opacity: .58; transform: translate(1px, 4px) scale(.94, .91); }
      37% { opacity: 1; transform: translateY(-1px) scale(1.015, 1.045); }
      100% { transform: none; }
    }
    @keyframes scoff-in {
      0% { opacity: .74; transform: skewY(-1deg); }
      31% { transform: translateY(-1px) skewX(-8deg) rotate(-1.2deg); }
      100% { opacity: 1; transform: none; }
    }
    @keyframes shrug-in {
      0%, 100% { transform: none; }
      42%, 61% { transform: translateY(-3px) rotate(-1.5deg) scaleX(.985); }
    }
    @keyframes nod-in {
      0%, 46%, 100% { transform: none; }
      26% { transform: translateY(3px) scaleY(.92); }
      69% { transform: translateY(1.6px) scaleY(.97); }
    }
    @keyframes shake-in {
      0%, 100% { transform: none; }
      24% { transform: translateX(-2.8px) skewX(-4deg); }
      53% { transform: translateX(2.4px) skewX(3.8deg); }
      77% { transform: translateX(-.9px); }
    }
    @keyframes wave-in {
      0%, 100% { transform: none; }
      22% { transform: translateY(-1px) rotate(-3deg); }
      43% { transform: rotate(2deg); }
      64% { transform: rotate(-1.55deg); }
      83% { transform: rotate(.7deg); }
    }
    @keyframes clap-in {
      0%, 40%, 100% { transform: none; }
      17%, 56% { transform: translateX(1px) scale(.95, 1.08); }
      27%, 69% { transform: scaleX(1.026); }
    }
    @keyframes smile-in {
      0%, 100% { transform: none; }
      44% { transform: translateY(-1.1px) scale(1.016, 1.035); text-shadow: 0 1px .65em #efbc7059; }
    }
    @keyframes pop {
      0% { transform: scale(.94); }
      35% { transform: translateY(-16px) scale(1.07); }
      70% { transform: translateY(3px) scale(.99); }
      100% { transform: none; }
    }
    @keyframes shy {
      0%, 100% { transform: none; }
      40% { transform: scale(.96) rotate(-1deg); }
    }
    @keyframes recoil {
      0%, 100% { transform: none; }
      25% { transform: translateY(-3px) scale(1.01,1.028); }
    }
    @keyframes spark { 28% { border-color: #ffd49b85; } }
    @keyframes quiet-spark { 24% { border-color: #f4cba68a; box-shadow: 0 0 8px #f4cba629; } }
    @keyframes glow { 30% { border-color: #ebc77a; box-shadow: 0 0 28px #ebc77a66; } }
    @keyframes blush { 40% { background-color: #513b4c; } }
    @keyframes cheer { 30%, 68% { background-color: #3d4841; } }
  `,
  switcher: String.raw`
    :host { all: initial; color-scheme: dark; position: fixed; z-index: 2147483600; font: 13px/1.3 system-ui, sans-serif; color: #f0e9ef; }
    :host([hidden]) { display: none; }
    button { display: flex; align-items: center; gap: 8px; padding: 7px 10px; white-space: nowrap; border-radius: 22px; font: 650 13px/1.3 system-ui, sans-serif; color: #ece5eb; background: #262226; border: 1px solid #514653; cursor: pointer; box-shadow: 0 3px 14px #0003; }
    button:hover { border-color: #b897b2; }
    button:focus-visible { outline: 2px solid #f5cbea; outline-offset: 2px; }
    .track { display: inline-flex; width: 30px; height: 16px; align-items: center; padding: 2px; border-radius: 10px; background: #5a5059; box-sizing: border-box; }
    .track::before { content: ""; width: 12px; height: 12px; border-radius: 50%; background: #e3dadf; transition: transform 160ms ease; }
    [aria-checked="true"] .track { background: #d3a5c9; }
    [aria-checked="true"] .track::before { transform: translateX(14px); background: #322432; }
    @media (prefers-reduced-motion: reduce) { .track::before { transition: none; } }
  `,
};
