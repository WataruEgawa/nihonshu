/* Illustrations drawn in SVG, carried over from the pilot. */
(function (root) {
'use strict';
function kuraRoom(){return '<img class="room" src="assets/journey/room.webp" alt="">';}
function bottle(s,i){/* s = {color, label, caption} */return '<svg viewBox="0 0 160 190" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bot'+i+'" x2="1" y2=".2"><stop stop-color="#1c2725"/><stop offset=".3" stop-color="'+s.color+'"/><stop offset=".5" stop-color="'+s.color+'"/><stop offset="1" stop-color="#202824"/></linearGradient></defs><path d="M63 13h34v31q0 11 10 23l8 11q5 8 5 20v70q0 10-10 10H50q-10 0-10-10V98q0-12 5-20l8-11q10-12 10-23Z" fill="url(#bot'+i+')" stroke="#35453c" stroke-width="1.5"/><rect x="61" y="8" width="38" height="17" rx="3" fill="#ac9460"/><path d="M66 12v9m7-9v9m7-9v9m7-9v9m7-9v9" stroke="#66543a"/><rect x="47" y="87" width="66" height="73" rx="1" fill="#eee2c5"/><rect x="51" y="91" width="58" height="65" fill="none" stroke="#ab9369"/><text x="80" y="120" text-anchor="middle" font-family="serif" font-size="19" fill="#3e3730">'+s.label+'</text><text x="80" y="138" text-anchor="middle" font-size="8" fill="#8f4f42">'+(s.caption||'')+'</text><path d="M49 101v53" stroke="#fff" stroke-width="2" opacity=".6"/></svg>'}
root.KB_ART = { kuraRoom, bottle };
})(window);
