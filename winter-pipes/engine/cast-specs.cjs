/* A distinct, fixed anatomical and material identity per cast role.
 Measured reference ranges used as guardrails; not copies of reference costumes. */
const base=require('./character-spec.json')
const copy=o=>JSON.parse(JSON.stringify(o))
function spec(id,head,torso,limbs,palette,shape){
 let q=copy(base);q.id='garbage-'+id+'-v13';Object.assign(q.head,head,shape);Object.assign(q.torso,torso);Object.assign(q.limbs,limbs);Object.assign(q.palette,{ink:'#221520',dayFace:['#fffefa','#fbf4ef','#e1dae4'],nightFace:['#a8b6e3','#899bd7','#6d7cba'],sunsetFace:['#fff9e8','#f9e8cf','#e9c2a9']},palette);return q
}
// Paths are in canonical face artwork coordinates. Outer and inner curves provide
// deliberately asymmetric highlight-side vs shadow-side border thickness.
const fatherShape={outer:'M-85 -8 C-92 -43 -58 -77 -24 -84 C11 -90 52 -77 75 -48 C92 -20 93 19 76 47 C58 76 20 89 -18 85 C-50 81 -73 59 -83 31 Q-91 10 -85 -8Z',inner:'M-81 -8 C-86 -40 -55 -74 -23 -80 C9 -85 48 -72 68 -45 C82 -18 83 15 67 40 C50 65 17 77 -17 76 C-44 72 -66 54 -77 28 Q-85 10 -81 -8Z'}
const driverShape={outer:'M-86 -12 C-91 -45 -58 -79 -18 -84 Q39 -90 73 -54 C94 -32 96 16 81 43 Q52 84 5 86 C-37 89 -70 69 -81 38 Q-92 12 -86 -12Z',inner:'M-81 -12 C-86 -42 -55 -75 -18 -80 Q36 -85 66 -50 C84 -28 86 12 73 38 Q46 73 5 77 C-32 80 -64 63 -75 35 Q-85 11 -81 -12Z'}
const neighborShape={outer:'M-78 -14 Q-91 -43 -49 -76 C-26 -93 18 -91 51 -69 Q84 -49 85 -12 C87 30 68 66 36 81 Q9 92 -25 83 C-56 73 -76 44 -83 14Z',inner:'M-75 -14 Q-84 -44 -47 -73 C-25 -87 16 -85 46 -65 Q77 -45 77 -11 C78 26 59 56 32 72 Q7 82 -25 75 C-51 64 -70 40 -77 12Z'}
const childShape={outer:'M-86 -6 C-89 -46 -60 -76 -20 -83 C26 -92 64 -67 82 -37 C99 1 83 46 58 66 C25 91 -25 91 -57 64 C-83 43 -92 18 -86 -6Z',inner:'M-82 -6 C-85 -43 -57 -73 -19 -79 C23 -86 59 -63 75 -34 C90 1 76 40 51 58 C24 81 -23 82 -52 58 C-77 38 -86 16 -82 -6Z'}
module.exports={
 father:spec('father',{width:178,height:174,neckToCenter:83},{length:151,width:116,depth:96,shoulderX:52,shoulderY:135,hipX:16},{armWidth:10.6,legWidth:9.5,handRadius:6.0},{shirt:['#a1c967','#55932c','#28511e'],shorts:['#344a65','#426681','#233546']},fatherShape),
 driver:spec('driver',{width:178,height:174,neckToCenter:83},{length:154,width:118,depth:100,shoulderX:54,shoulderY:138,hipX:21},{armWidth:12.0,legWidth:10.5,handRadius:7.1},{shirt:['#586b76','#344a5c','#223344'],shorts:['#303a43','#394a53','#1e272e'],dayFace:['#fffdf7','#fff5e7','#e9d6df']},driverShape),
 neighbor:spec('neighbor',{width:178,height:170,neckToCenter:80},{length:150,width:126,depth:98,shoulderX:57,shoulderY:135,hipX:17},{armWidth:10.0,legWidth:9.0,handRadius:5.7},{shirt:['#ce9abb','#9d4b76','#603752'],shorts:['#464250','#625969','#332b3c'],dayFace:['#fffdf7','#fbf0e5','#e3dbe7']},neighborShape),
 child:spec('child',{width:189,height:180,neckToCenter:85},{length:113,width:151,depth:108,shoulderX:69,shoulderY:100,hipX:17,shortsHeight:25},{upperArm:56,forearm:58,thigh:53,shin:53,armWidth:10.0,legWidth:9.0,handRadius:5.8},{shirt:['#f6b3a6','#de877e','#a64e58'],shorts:['#47749c','#5d87ad','#314a78'],dayFace:['#fffaf2','#fff2e8','#f0dbe1']},childShape)
}
