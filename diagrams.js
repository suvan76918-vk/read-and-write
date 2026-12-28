// Economics diagrams, redrawn from the textbook. Each step: [what to say, what to draw]. Labels go through L() so they can be hidden for practice.
const L=(t,x,y,a='start',c='')=>`<g class="lb ${c}" data-l="${t}"><text x="${x}" y="${y}" text-anchor="${a}">${t}</text></g>`;
const LN=(x1,y1,x2,y2,c='a')=>`<path class="${c}" pathLength="1" d="M${x1} ${y1}L${x2} ${y2}"/>`,PT=(d,c='a')=>`<path class="${c}" pathLength="1" d="${d}"/>`;
const DOT=(x,y)=>`<circle cx="${x}" cy="${y}" r="5"/>`,DASH=(...p)=>`<polyline class="dash" points="${p.join(' ')}"/>`,TX=(t,x,y,a='middle')=>`<text class="s" x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
const CURVE=(f,a,b,c='a')=>{let d='';for(let i=0;i<=40;i++){const x=a+(b-a)*i/40;d+=(i?'L':'M')+x.toFixed(1)+' '+f(x).toFixed(1)}return PT(d,c)};
const AXES=(x,y,by=250)=>`<path class="ax" d="M60 14V${by}H386"/><path class="tip2" d="M60 8l-5 10h10zM392 ${by}l-10-5v10z"/>${TX('O',48,by+14)}${TX('Y',46,18)}${TX('X',390,by+18)}<text class="s" x="225" y="${Math.max(by+38,288)}" text-anchor="middle">${x}</text><text class="s" transform="translate(16 ${by/2+10})rotate(-90)" text-anchor="middle">${y}</text>`;
const ac=x=>165-.00247*(x-235)**2,mc=x=>{const s=x-190;return 198-.7333*s-.00755*s*(x-235)};
const DIAGRAMS={
 demand:{t:'Demand curve',u:'Unit 3',steps:[
  ['Draw the two axes. Price goes on OY. Quantity demanded goes on OX.',AXES('Quantity demanded (kg)','Price (₹)')],
  ['Mark the prices 10 to 50, and the quantities 1 to 5.',[10,20,30,40,50].map(p=>TX(p,52,255-p*4,'end')).join('')+[1,2,3,4,5].map(q=>TX(q,60+q*55,266)).join('')],
  ['Put a dot for each row of the table. At ₹50, 1 kg. At ₹10, 5 kg.',[1,2,3,4,5].map(q=>DOT(60+q*55,50+(q-1)*40)).join('')],
  ['Join the dots. The curve DD slopes downward from left to right.',LN(105,43,350,221)+L('D',98,38,'end')+L('D₁',356,232)]],
  end:'When the price falls, demand rises. This is an inverse relation.',
  play:{lab:'Price',min:10,max:50,step:10,v:30,f:p=>{const q=6-p/10,x=60+q*55,y=250-p*4;return [DASH(60+','+y,x+','+y,x+',250')+DOT(x,y),`At ₹${p}, people buy ${q} kg.`]}}},
 icmap:{t:'Indifference map',u:'Unit 2, page 28',steps:[
  ['Draw the axes. Good X on OX. Good Y on OY.',AXES('Good X','Good Y')],
  ['Draw the first curve, IC₁. It bends towards the origin.',PT('M82 70Q100 215 285 226')+L('IC₁',290,232)],
  ['Draw IC₂ above it. Do not let them touch.',PT('M122 50Q142 180 318 190')+L('IC₂',323,196)],
  ['Draw IC₃ above that.',PT('M165 32Q188 140 346 152')+L('IC₃',350,158)]],end:'A higher curve gives higher satisfaction. IC₃ is more than IC₂, and IC₂ is more than IC₁.'},
 iccut:{t:'Two indifference curves cannot cut',u:'Unit 2',steps:[
  ['Draw the axes. Good X on OX. Good Y on OY.',AXES('Good X','Good Y')],
  ['Draw the first curve, IC₁.',CURVE(x=>235-9000/(x-30),76,350)+L('IC₁',354,202)],
  ['Draw IC₂ so that it wrongly cuts IC₁.',CURVE(x=>270-13000/(x-80),135,345,'b')+L('IC₂',350,234)],
  ['Mark C where they cut. Mark A on IC₁ and B on IC₂.',DOT(251,194)+L('C',250,182)+DOT(100,106.4)+L('A',82,118)+DOT(160,107.5)+L('B',170,106)]],end:'A = C and B = C, so A should equal B. But B has more goods than A. So two curves can never cut.'},
 budget:{t:'Budget line (price line)',u:'Unit 2, page 33',steps:[
  ['Draw the axes. Good X on OX. Good Y on OY.',AXES('Good X','Good Y')],
  ['Mark P at 10 units of Y. All the income is spent on Y.',TX(10,52,55,'end')+DOT(60,50)+L('P',70,46)],
  ['Mark L at 5 units of X. All the income is spent on X.',TX(5,310,266)+DOT(310,250)+L('L',318,242)],
  ['Join P and L. This is the budget line.',LN(60,50,310,250)]],end:'Every point on PL uses the full income. The slope is Px ÷ Py.'},
 utility:{t:'Total utility and marginal utility',u:'Unit 2, page 24',steps:[
  ['Draw the axes. Utility on OY. Units of good X on OX. Leave space below the line for minus.',AXES('Quantity of good X','Total and marginal utility',215)+[1,2,3,4,5,6].map(n=>TX(n,60+n*48,229)).join('')+[20,40,60,80,100].map(n=>TX(n,52,220-n*1.7,'end')).join('')],
  ['Total utility: 40, 70, 90, 100, 100, 90. It rises, then falls.',PT('M108 147L156 96L204 62L252 45L300 45L348 62')+L('TU',354,66)+[40,70,90,100,100,90].map((u,i)=>DOT(108+i*48,215-u*1.7)).join('')],
  ['Marginal utility: 40, 30, 20, 10, 0, minus 10. It falls all the time.',PT('M108 147L156 164L204 181L252 198L300 215L348 232','b')+L('MU',354,242)],
  ['Mark where MU touches the OX line. This is the point of satiety, at unit 5.',DASH('300,45','300,215')+DOT(300,215)+L('Point of satiety',340,256,'end')]],end:'When TU is highest, MU is zero. When TU falls, MU is negative.',
  play:{lab:'Units used',min:1,max:6,step:1,v:1,f:n=>{const T=[40,70,90,100,100,90],M=[40,30,20,10,0,-10],x=60+n*48;return [DASH(x+',215',x+','+(215-T[n-1]*1.7))+DOT(x,215-T[n-1]*1.7)+DOT(x,215-M[n-1]*1.7),`Unit ${n}: total utility ${T[n-1]}, marginal utility ${M[n-1]}.`]}}},
 price:{t:'Price under perfect competition',u:'Unit 5',steps:[
  ['Draw the axes. Price on OY. Quantity demanded and supplied on OX.',AXES('Quantity demanded and supplied (kg)','Price (₹)')+[10,20,30,40,50].map(p=>TX(p,52,255-p*4,'end')).join('')+[20,30,40,50,60].map(q=>TX(q,60+q*4.6,266)).join('')],
  ['Draw the demand curve DD. It slopes downward.',LN(152,50,336,210)+L('D',146,44,'end')+L('D₁',342,218)],
  ['Draw the supply curve SS. It slopes upward.',LN(152,210,336,50,'b')+L('S',146,222,'end')+L('S₁',342,46)],
  ['Mark E where they meet. The price is ₹30 and the quantity is 40 kg.',DASH('60,130','244,130','244,250')+DOT(244,130)+L('E',254,134)]],end:'At E, demand equals supply. This is the equilibrium price.',
  play:{lab:'Price',min:10,max:50,step:10,v:10,f:p=>{const d=70-p,s=p+10,y=250-p*4,X=q=>60+q*4.6;return [LN(60,y,380,y,'dash')+DOT(X(d),y)+DOT(X(s),y),`At ₹${p}: demand ${d} kg, supply ${s} kg. `+(d>s?'Shortage, so the price goes up.':d<s?'Extra supply, so the price comes down.':'They are equal. This is equilibrium.')]}}},
 elastic:{t:'Five types of price elasticity',u:'Unit 3, page 49',swap:1,steps:[
  ['Perfectly elastic. Ed = infinity. The curve is a flat line, parallel to OX.',AXES('Quantity demanded','Price')+LN(60,130,340,130)+L('D',348,135)+L('Ed = ∞',210,80)],
  ['Perfectly inelastic. Ed = 0. The curve is a straight line up, parallel to OY.',AXES('Quantity demanded','Price')+LN(190,30,190,250)+L('D',198,36)+L('Ed = 0',240,110)],
  ['Unitary elastic. Ed = 1. The curve is a rectangular hyperbola.',AXES('Quantity demanded','Price')+CURVE(x=>250-12000/(x-60),120,350)+L('D',122,44)+L('D₁',356,212)+L('Ed = 1',230,110)],
  ['Relatively elastic. Ed is more than 1. The curve is flatter.',AXES('Quantity demanded','Price')+LN(80,90,350,170)+L('D',78,80)+L('D₁',356,176)+L('Ed > 1',230,80)],
  ['Relatively inelastic. Ed is less than 1. The curve is steeper.',AXES('Quantity demanded','Price')+LN(130,40,220,235)+L('D',122,36,'end')+L('D₁',228,240)+L('Ed < 1',240,110)]],end:'Flat line: infinity. Straight up: zero. Hyperbola: one. Flatter: more than one. Steeper: less than one.'},
 product:{t:'Law of variable proportions',u:'Unit 4, page 70',steps:[
  ['Draw the axes. Product on OY. Units of labour on OX.',AXES('Units of variable factor (labour)','TP, AP, MP')],
  ['Draw total product, TP. It rises, reaches the top at C, then falls.',PT('M60 250C95 175 125 110 190 72C215 57 245 50 270 50C300 50 330 62 350 95')+L('TP',355,104)+DOT(270,50)+L('C',266,40)],
  ['Draw marginal product, MP. It rises first, then falls and goes below OX.',PT('M60 250C90 205 115 185 140 185C165 185 178 192 190 200C220 218 250 236 270 250L300 268','b')+L('MP',304,274)],
  ['Draw average product, AP. MP cuts it at its highest point, E.',PT('M60 250C100 215 150 200 190 200C240 200 300 215 350 232','c')+L('AP',355,238)+DOT(190,200)+L('E',192,190)],
  ['Draw two lines down. They make Stage 1, Stage 2 and Stage 3.',DASH('190,72','190,250')+DASH('270,50','270,250')+L('Stage 1',125,240,'middle','sm')+L('Stage 2',231,142,'middle','sm')+L('Stage 3',322,142,'middle','sm')]],end:'Stage 1 ends when AP is highest. Stage 2 ends when MP is zero. A producer works in Stage 2.'},
 monopoly:{t:'Price under monopoly',u:'Unit 5',steps:[
  ['Draw the axes. Cost and revenue on OY. Output on OX.',AXES('Quantity of output','Cost and revenue')],
  ['Draw AR and MR. Both slope down. MR is below AR.',LN(60,50,350,215)+L('AR',354,222)+LN(60,50,235,249,'b')+L('MR',240,244)],
  ['Draw AC like a U. Draw MC so that it cuts AC at its lowest point.',CURVE(ac,115,325,'c')+L('AC',330,146)+CURVE(mc,150,275,'d')+L('MC',278,106)],
  ['Mark E where MR equals MC. Go down to Q, and go up to A on AR.',DASH('190,124','190,250')+DOT(190,198)+L('E',200,202)+TX('Q',190,266)+DOT(190,124)+L('A',194,114)],
  ['The price is P and the cost is C. The box PABC is the profit.',`<rect class="box" x="60" y="124" width="130" height="36"/>`+DASH('60,124','190,124')+DASH('60,160','190,160')+L('P',52,129,'end')+L('C',52,165,'end')+L('B',196,150)]],end:'The monopolist is in equilibrium where MR = MC. The price is read from AR.'},
 rent:{t:'Ricardian theory of rent',u:'Unit 6, page 113',steps:[
  ['Draw the axes. Value of output on OY. Grades of land on OX.',AXES('Grades of land','Value of output (₹)')],
  ['Draw three equal boxes for lands A, B and C. This is the cost, ₹6,000 each.',[0,1,2].map(i=>`<rect class="land" x="${90+i*75}" y="130" width="75" height="120"/>`).join('')+L('A',127,198,'middle')+L('B',202,198,'middle')+L('C',277,198,'middle')],
  ['Add the rent on land A: ₹4,000.','<rect class="box" x="90" y="50" width="75" height="80"/>'+L('4,000',127,95,'middle')],
  ['Add the rent on land B: ₹2,000.','<rect class="box" x="165" y="90" width="75" height="40"/>'+L('2,000',202,115,'middle')],
  ['Land C has no extra. It is the marginal land, so it has no rent.',L('Marginal land',292,121,'middle')]],end:'Rent is the extra output of better land over the marginal land.'},
 keynes:{t:'Effective demand (Keynes)',u:'Unit 8, page 150',steps:[
  ['Draw the axes. AS and AD price on OY. Employment on OX.',AXES('Employment','AS and AD price')],
  ['Draw AS. It starts from O, slopes up, then goes straight up at full employment.',PT('M60 250L290 90V26')+L('AS',297,30)],
  ['Draw AD₁, which is C + I. It starts above O and cuts AS at E₁.',LN(60,215,350,113.5,'b')+L('AD₁',354,118)+DOT(161.2,179.6)+L('E₁',164,200)+DASH('161.2,179.6','161.2,250')+TX('N₁',161,266)],
  ['Draw AD₂, which is C + I + G. It cuts AS at E₂. This is full employment.',LN(60,170.5,350,69,'c')+L('AD₂',354,74)+DOT(290,90)+L('E₂',296,108)+DASH('290,90','290,250')+TX('N(F)',290,266)],
  ['Draw AD₃. It cuts AS at E₃. The gap from E₂ to E₃ is the inflationary gap.',LN(60,135.5,350,34,'d')+L('AD₃',354,38)+DOT(290,55)+L('E₃',296,70)+L('Inflationary gap',274,48,'end')]],end:'Effective demand is where AD = AS. After full employment, only prices rise.'}};
