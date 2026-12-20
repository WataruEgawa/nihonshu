// Draw the reusable glass and paper once per build. The UI adds each name as live type.
// The three profiles use separate mouth, shoulder and label proportions.
const profiles = {
  large: [14, 27, 102, 118, 220, 238, 373],
  small: [19, 33, 87, 108, 214, 229, 364],
  mini: [23, 44, 116, 130, 230, 251, 362]
};
const colors = {
  tea: ['210e07', '521f0b', '99400c', 'd77918'],
  green: ['041509', '093919', '267631', '90b735'],
  dark: ['120e09', '34150b', '5d2409', '893708'],
  pine: ['06110d', '10231b', '264630', '486132']
};
const designs = {
  amber: ['large', 'tea', 'a32217', 'd6b066'],
  green: ['large', 'green', null, 'd6bd79'],
  brown: ['large', 'dark', null, 'c6c4b7'],
  forest: ['large', 'pine', '243f55', 'bababc'],
  gold: ['large', 'tea', 'ffefc5', 'dfd0ac'],
  'small-amber': ['small', 'dark', null, 'cda44e'],
  'small-green': ['small', 'green', 'fff7df', 'c4beb2'],
  mini: ['mini', 'green', '214e3b', 'c8c4b6']
};

const gradient = (id, stops, vertical = false) => `<linearGradient id="${id}" ${vertical ? 'x2="0" y2="1"' : ''}>${stops.map(([p,c]) => `<stop offset="${p}%" stop-color="#${c}"/>`).join('')}</linearGradient>`;

export function glass(id) {
  const [size, tint, band, cap] = designs[id];
  const [r, h, line, shoulder, side, top, bottom] = profiles[size];
  const [edge, shade, middle, glow] = colors[tint];
  const w = size === 'mini' ? 54 : size === 'small' ? 52 : 50;
  const left = 60 - w, right = 60 + w, neck = 60 - r, neckR = 60 + r;
  const ink = band && !band.startsWith('ff') ? band : '243b30';
  const outline = `M${neck} ${h} C${neck} 104 ${left} 157 ${left} ${side} V382 Q${left} 397 ${left+12} 398 Q60 402 ${right-12} 398 Q${right} 397 ${right} 382 V${side} C${right} 157 ${neckR} 104 ${neckR} ${h}Z`;
  const collar = `M19 ${shoulder+58} Q60 ${shoulder-58} 101 ${shoulder+58} Q60 ${shoulder+24} 19 ${shoulder+58}Z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 404" width="240" height="808">
  <defs>
    <clipPath id="cut"><path d="${outline}"/></clipPath>
    ${gradient('glass', [[0,edge],[6,shade],[19,middle],[39,glow],[58,glow],[81,middle],[96,shade],[100,edge]])}
    ${gradient('cap', [[0,'554834'],[10,cap],[26,'fff9e1'],[43,cap],[76,cap],[92,'776145'],[100,cap]])}
    ${gradient('paper', [[0,'887d68'],[8,'cfbfa1'],[19,'f6efd9'],[38,'fffdf1'],[78,'faf4e4'],[94,'d0c4ac'],[100,'998975']])}
    ${gradient('depth', [[0,edge],[6,shade],[28,edge],[65,middle],[100,edge]],true)}
    ${gradient('light', [[0,'ffffff00'],[48,'fffffff0'],[100,'ffffff00']])}
  </defs>
  <g clip-path="url(#cut)">
    <path d="${outline}" fill="url(#glass)"/>
    <path d="M${neck} ${h}H${neckR}L${neckR+5} ${line}H${neck-5}Z" fill="url(#glass)"/>
    <path d="M0 ${line}H120V400H0Z" fill="url(#depth)" opacity=".41"/>
    <path d="M0 ${line}H120" stroke="#${edge}" stroke-width="2.3"/>
    <path d="${outline}" fill="none" stroke="#${edge}" stroke-width="5"/>
    <path d="M${neck+3} ${h}C${neck+3} 113 18 157 19 225V380H40V225C39 176 ${neck+12} 116 ${neck+10} ${h}Z" fill="url(#light)" opacity=".47"/>
    <path d="M${neck+5} 36C${neck+6} 110 25 163 26 221" stroke="#fffdfa" opacity=".29" fill="none" stroke-width="2"/>
    <path d="M${neckR-4} 43C${neckR-4} 105 ${right-5} 172 ${right-5} 222V370" stroke="#fff" opacity=".18" fill="none" stroke-width="3"/>
    ${band ? `<path d="${collar}" fill="#${band}" stroke="#fff5d9" stroke-width="4"/>
      <path d="${collar}" fill="none" stroke="#ac8333" stroke-width="1.5"/>
      <text x="60" y="${shoulder+28}" fill="#${band===ink ? 'fff9df' : ink}" font-family="serif" font-size="15" font-weight="bold" text-anchor="middle">清 酒</text>` : ''}
    <path d="M${left} ${top}q${w} 3 ${2*w} 0V${bottom}q-${w} 5 -${2*w} 0Z" fill="url(#paper)"/>
    <path d="M${left} ${top+5}q${w} 3 ${2*w} 0 M${left} ${bottom-5}q${w} 5 ${2*w} 0" stroke="#${band ? ink : 'b18e50'}" stroke-width="${band ? 5 : 1}"/>
    ${band ? `<path d="M8 ${top+10}q52 4 104 0 M8 ${bottom-10}q52 4 104 0" fill="none" stroke="#b79140" stroke-width="1.8"/>` : ''}
    <rect x="23" y="${bottom-33}" width="12" height="15" rx="1" fill="#ae271b"/>
    <path d="M25 ${bottom-30}h8m-4 0v9m-4-6h8v5h-8Z" stroke="#fff8ca" fill="none"/>
    <path d="M9 382Q60 389 111 382V402H9" fill="#${edge}" opacity=".88"/>
    <path d="M20 386Q60 392 100 386" stroke="#fff" opacity=".2" fill="none" stroke-width="2"/>
  </g>
  <rect x="${neck-2}" y="${h+5}" width="${2*r+4}" height="5" rx="2" fill="url(#glass)" stroke="#${edge}"/>
  <rect x="${neck-1}" y="3" width="${2*r+2}" height="${h}" rx="3" fill="url(#cap)" stroke="#726247"/>
  ${[7,10,h-4,h].map(y => `<path d="M${neck} ${y}h${2*r}" stroke="#57492d" opacity=".62"/><path d="M${neck} ${y+1}h${2*r}" stroke="#fff" opacity=".74"/>`).join('')}
</svg>`;
}
