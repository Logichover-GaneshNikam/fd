var MULTI=true;
/* Calculators – part 1 */
var C={};
function n(v){return parseFloat(v)}
function f(x,d){if(!isFinite(x))return '–';d=d===undefined?3:d;var s=(+x).toFixed(d);return s.indexOf('.')>=0?s.replace(/\.?0+$/,''):s}
function arr(s){return String(s).split(/[,;\s]+/).filter(function(x){return x!==''}).map(Number)}
C.salt={t:'API salt / assay / water correction – quantity of API per unit and per batch',
how:'Enter label claim (as free base/acid), molecular weights, the assay basis on the CoA and water/LOD. Gives the actual API to dispense.',
i:[['lc','Label claim (mg of base per unit)',100,'Strength on the label, expressed as the active moiety'],['mws','MW of salt form',589.7,'From CoA / monograph, include hydrate water if API is a hydrate'],['mwb','MW of free base/acid',493.6,'Active moiety MW'],['as','Assay of API (%)',99.6,'Value from API CoA'],['basis','Assay basis','dry|Dried/anhydrous basis|asis|As-is basis','If CoA assay is on dried or anhydrous basis, water/LOD correction is needed'],['wat','Water or LOD (%)',0.4,'KF water or LOD from CoA – used only when basis = dried/anhydrous'],['ov','Overage (%)',0,'Manufacturing overage only if justified (ICH Q8 / 3.2.P.2.2.1)'],['units','Batch size (units)',100000,'Number of tablets/capsules']],
fn:function(v){var sf=(v.mws>0&&v.mwb>0)?v.mws/v.mwb:1;var q=v.lc*sf*(100/v.as);if(v.basis=='dry')q=q*100/(100-v.wat);q=q*(1+v.ov/100);var b=q*v.units/1e6;
return 'Salt factor = '+f(v.mws)+' / '+f(v.mwb)+' = <b>'+f(sf,4)+'</b><br>API per unit = <b>'+f(q,3)+' mg</b> (theoretical '+f(v.lc*sf,3)+' mg)<br>API per batch = <b>'+f(b,4)+' kg</b><br><i>Reading:</i> the extra '+f(q-v.lc*sf,3)+' mg/unit over theoretical is normally compensated by reducing the main diluent (e.g., MCC/lactose) so unit weight stays constant – write this “compensation” clause in the BMR.'},
fx:'Salt factor (SF) = MW salt ÷ MW base. API qty = LC × SF × 100/Assay% × [100/(100 − water%) if assay is on dried/anhydrous basis] × (1 + overage%/100).',
ex:'Imatinib mesylate: MW 589.7, base 493.6 → SF = 1.1947. 100 mg tablet, assay 99.6% on dried basis, LOD 0.4% → 100 × 1.1947 × 100/99.6 × 100/99.6 = 120.43 mg per tablet.',
ref:'ICH Q8(R2) (formula & overage justification), 3.2.P.3.2 Batch formula (ICH M4Q); pharmacopoeial monograph for assay basis.'};
C.formula={t:'Unit formula → batch formula, % w/w and mg/unit',
how:'Paste one ingredient per line as “name, mg per unit”. Enter batch size. Gives % w/w and kg per batch. To convert % to mg, enter target unit weight and use “name, %” lines with % mode.',
i:[['rows','Ingredients (name, value) – one per line','Drug (as salt), 120.43\nMicrocrystalline cellulose PH101, 180\nLactose monohydrate, 80\nCroscarmellose sodium, 12\nPovidone K30, 10\nMagnesium stearate, 4','Each line: ingredient name, comma, value','ta'],['mode','Values are','mg|mg per unit|pct|% w/w of unit','Choose % if you are designing from a target % composition'],['uw','Target unit weight (mg) – for % mode',400,'Core tablet / fill weight'],['units','Batch size (units)',100000,'Number of tablets/capsules']],
fn:function(v){var L=String(v.rows).split('\n').map(function(l){var p=l.split(',');return [p.slice(0,-1).join(',').trim(),n(p[p.length-1])]}).filter(function(r){return r[0]&&isFinite(r[1])});
var mg=L.map(function(r){return v.mode=='pct'?r[1]*v.uw/100:r[1]});var tot=mg.reduce(function(a,b){return a+b},0);
var h='<table><tr><th>Ingredient</th><th>mg/unit</th><th>% w/w</th><th>kg/batch</th></tr>';L.forEach(function(r,k){h+='<tr><td>'+r[0]+'</td><td>'+f(mg[k],3)+'</td><td>'+f(mg[k]/tot*100,2)+'</td><td>'+f(mg[k]*v.units/1e6,4)+'</td></tr>'});
h+='<tr><th>Total</th><th>'+f(tot,2)+'</th><th>100</th><th>'+f(tot*v.units/1e6,3)+'</th></tr></table>';
if(v.mode=='pct'){var s=L.reduce(function(a,r){return a+r[1]},0);if(Math.abs(s-100)>0.01)h+='<b>Warning:</b> your % add up to '+f(s,2)+'%, not 100%.'}
return h+'<i>Reading:</i> compare each excipient’s mg/unit against the FDA IID maximum potency for the route/dosage form (US) – exceeding it needs safety justification.'},
fx:'kg/batch = mg/unit × units ÷ 10⁶; % w/w = mg/unit ÷ unit weight × 100; mg/unit = % × unit weight ÷ 100.',
ex:'MCC 180 mg in a 406.4 mg tablet = 44.3% w/w; for 100,000 tablets = 18.0 kg.',
ref:'ICH M4Q 3.2.P.1 / 3.2.P.3.2; FDA Inactive Ingredient Database for maximum potency per unit dose.'};
C.occupancy={t:'Equipment occupancy / capacity – RMG, FBD, blender, compression, coating',
how:'Enter gross (total) equipment volume, the usable fill range and the bulk density of your material. Gives the minimum and maximum batch that fits. Add press data to get compression time.',
i:[['vol','Gross volume of bowl/bin/container (L)',600,'Nameplate volume, e.g. RMG 600 L, FBD 500 L, bin 1000 L'],['fmin','Minimum working fill (%)',30,'Typical guidance ranges – confirm with the equipment manual/OEM'],['fmax','Maximum working fill (%)',70,'Over-filling reduces mixing efficiency'],['bd','Bulk density (g/mL)',0.5,'Measured per USP <616>/Ph. Eur. 2.9.34 for the blend/granules at that stage'],['tabs','Tablets in batch',300000,'For press time'],['st','Press stations',45,'Number of punch stations'],['rpm','Turret speed (RPM)',30,''],['sides','Rotary output',"1|Single-sided (1 tablet per station per rev)|2|Double-sided (2 per rev)",''],['eff','Press efficiency (%)',80,'Allow for set-up, IPC checks, stoppages']],
fn:function(v){var mn=v.vol*v.fmin/100*v.bd,mx=v.vol*v.fmax/100*v.bd;var out=v.st*v.rpm*60*n(v.sides)*v.eff/100;var hrs=v.tabs/out;
return 'Working batch range = <b>'+f(mn,1)+' – '+f(mx,1)+' kg</b><br>Press output ≈ <b>'+f(out,0)+' tablets/h</b> at '+v.eff+'% efficiency → compression time ≈ <b>'+f(hrs,2)+' h</b><br><i>Reading:</i> if your batch is below the minimum, the impeller/chopper or blades won’t engage the bed properly (poor mixing, wrong end point); above maximum, mixing is inefficient and the lid/filter bag may be loaded. Choose the equipment whose range brackets the batch, then book equipment time = process time + cleaning + line clearance.'},
fx:'Batch (kg) = Gross volume (L) × fill fraction × bulk density (kg/L). Press output/h = stations × RPM × 60 × sides × efficiency.',
ex:'600 L RMG, fill 30–70%, granulation bulk density 0.5 g/mL → 90–210 kg. 45-station press at 30 RPM single-sided, 80% → 64,800 tablets/h; 300,000 tablets ≈ 4.6 h.',
ref:'Equipment OEM manuals; bulk density USP <616> / Ph. Eur. 2.9.34; SUPAC-IR equipment classes (FDA SUPAC-IR/MR Manufacturing Equipment Addendum).'};
C.tipspeed={t:'RMG impeller tip speed & Froude number – scale-up',
how:'Enter the lab/pilot impeller diameter and RPM, and the commercial impeller diameter. Gives tip speed, Froude number and the RPM for the large mixer by both scale-up rules.',
i:[['d1','Small-scale impeller diameter (m)',0.3,'Blade tip-to-tip diameter, from the equipment drawing'],['n1','Small-scale impeller speed (RPM)',250,''],['d2','Large-scale impeller diameter (m)',1.0,''],['n2','Large-scale available speed (RPM, optional)',0,'Enter the slow/fast speed you have, to compare']],
fn:function(v){var t1=Math.PI*v.d1*v.n1/60,fr1=Math.pow(v.n1/60,2)*v.d1/9.81;var nt=v.n1*v.d1/v.d2,nf=v.n1*Math.sqrt(v.d1/v.d2);
var h='Small scale: tip speed = <b>'+f(t1,2)+' m/s</b>, Froude = <b>'+f(fr1,3)+'</b><br>Large-scale RPM for <u>constant tip speed</u> = <b>'+f(nt,0)+' RPM</b><br>Large-scale RPM for <u>constant Froude</u> = <b>'+f(nf,0)+' RPM</b> (tip speed then = '+f(Math.PI*v.d2*nf/60,2)+' m/s)';
if(v.n2>0){h+='<br>Your large-scale speed '+v.n2+' RPM → tip speed '+f(Math.PI*v.d2*v.n2/60,2)+' m/s, Fr '+f(Math.pow(v.n2/60,2)*v.d2/9.81,3)}
return h+'<br><i>Reading:</i> constant tip speed keeps shear at the blade tip similar (good for granule density/attrition); constant Froude keeps the powder-bed flow pattern similar. The two rules bracket the realistic speed – most companies pick the available speed nearest the window, then confirm end point by power/torque, granule PSD and LOD. Higher tip speed → denser, less porous granules (harder tablets? may slow dissolution); too low → weak, fine granules and poor flow.'},
fx:'Tip speed v = π·D·N/60 (m/s). Froude Fr = N²·D/g (N in rev/s, g = 9.81 m/s²). Constant tip speed: N₂ = N₁·D₁/D₂. Constant Froude: N₂ = N₁·√(D₁/D₂).',
ex:'D₁ 0.30 m at 250 RPM → v = 3.93 m/s. D₂ 1.0 m: constant tip speed → 75 RPM; constant Froude → 137 RPM.',
ref:'Horsthuis et al., Int J Pharm 1993 (Froude scale-up in high-shear mixers); Levin M (ed.), Pharmaceutical Process Scale-Up, 3rd ed.; FDA SUPAC-IR (equipment changes).'};
C.dwell={t:'Compression dwell time & press output',
how:'Enter pitch circle diameter (PCD) of the turret, turret RPM and the flat length of the punch head. Gives linear speed, dwell time and output; also the RPM that keeps dwell constant on another press.',
i:[['pcd','Pitch circle diameter (mm)',410,'Diameter through the centres of the punch bores – from press data sheet'],['rpm','Turret speed (RPM)',30,''],['fl','Punch head flat length (mm)',9.5,'Flat portion of the punch head in contact with the roller. Depends on tooling standard/head profile – take it from the tooling supplier drawing (TSM/EU)'],['st','Stations',45,''],['pcd2','Second press PCD (mm, optional)',0,'For scale-up/transfer to another press']],
fn:function(v){var vel=Math.PI*v.pcd*v.rpm/60;var dw=v.fl/vel*1000;var out=v.st*v.rpm*60;var h='Linear punch speed = <b>'+f(vel,0)+' mm/s</b> ('+f(vel/1000,3)+' m/s)<br>Dwell time = <b>'+f(dw,1)+' ms</b><br>Output = '+f(out,0)+' tablets/h (single-sided, 100%)';
if(v.pcd2>0){h+='<br>On press with PCD '+v.pcd2+' mm, same dwell needs <b>'+f(v.rpm*v.pcd/v.pcd2,1)+' RPM</b>'}
return h+'<br><i>Reading:</i> shorter dwell (higher speed) gives less time for plastic deformation and air escape → lower hardness, capping/lamination risk, especially for elastic or brittle blends. If tablets cap at commercial speed but not in R&D, match dwell time (reduce RPM), add pre-compression, or use larger flat-head tooling.'},
fx:'Linear speed (mm/s) = π × PCD × RPM / 60. Dwell time (ms) = head flat length ÷ linear speed × 1000. Constant dwell on press 2: RPM₂ = RPM₁ × PCD₁/PCD₂.',
ex:'PCD 410 mm, 30 RPM → 644 mm/s; flat 9.5 mm → 14.8 ms dwell.',
ref:'Natoli / I Holland tooling manuals; TSM (Tableting Specification Manual, APhA) and EU tooling standard (EN ISO 18084); Levin, Pharmaceutical Process Scale-Up.'};

C.coating={t:'Coating pan load (brim volume), coating suspension quantity, spray rate scale-up',
how:'Enter brim (working) volume of the pan from the OEM, core bulk density and fill. Then weight gain and solids content to get suspension needed and spray time; and lab/production loads to scale the spray rate.',
i:[['brim','Pan brim volume (L)',150,'Volume up to the pan opening/brim – from OEM; working load is usually a fraction of this'],['ff','Fill (% of brim volume)',85,'Check OEM; too low → tablets slide, poor mixing; too high → spill/logo erosion'],['bd','Core bulk density (g/mL)',0.75,'Measure by filling a known volume with cores'],['wg','Target weight gain (%)',3,'Typical IR film coat 2–4% – depends on purpose (taste, light, moisture, functional)'],['sol','Solids in suspension (% w/w)',12,'Per coating system supplier'],['eff','Coating efficiency (%)',90,'Lost to exhaust/pan walls'],['sr1','Lab/pilot spray rate (g/min)',40,''],['l1','Lab/pilot pan load (kg)',10,''],['g1','Guns at small scale',1,''],['g2','Guns at large scale',4,'']],
fn:function(v){var load=v.brim*v.ff/100*v.bd;var susp=load*v.wg/100/(v.sol/100)/(v.eff/100);var pg=v.sr1/v.g1,sr2=pg*v.g2,srl=v.sr1*load/v.l1;var t=susp*1000/sr2;
return 'Pan load ≈ <b>'+f(load,1)+' kg cores</b><br>Coating suspension needed ≈ <b>'+f(susp,2)+' kg</b> (solids applied '+f(load*v.wg/100,2)+' kg + losses)<br>Spray rate keeping the same rate per gun ('+f(pg,0)+' g/min/gun × '+v.g2+' guns) = <b>'+f(sr2,0)+' g/min</b> → spray time ≈ <b>'+f(t,0)+' min</b> ('+f(t/60,1)+' h)<br>For comparison, scaling purely by pan load would give '+f(srl,0)+' g/min ('+f(srl/v.g2,0)+' g/min/gun) – '+(srl/v.g2>1.3*pg?'<b>much higher per gun than lab → over-wetting risk; add guns or keep per-gun rate and accept longer time</b>':'similar per-gun rate – acceptable start point')+'<br><i>Reading:</i> keep spray rate per gun, atomisation air, gun-to-bed distance and the thermodynamic balance (inlet/exhaust temperature, airflow, bed temperature) similar. If per-gun rate is much higher than lab → over-wetting (twinning, logo bridging, picking); if too dry → spray drying, orange peel, rough surface. Spray rate per kg of tablets is usually lower in big pans because the spray zone is a smaller fraction of the bed.'},
fx:'Pan load (kg) = brim volume (L) × fill fraction × bulk density. Suspension (kg) = load × WG% ÷ solids% ÷ efficiency. Spray rate₂ = (spray rate₁ ÷ guns₁) × guns₂ (same per-gun rate); compare with load-proportional scaling. Weight gain % = (coated wt − core wt)/core wt × 100.',
ex:'150 L brim, 85%, 0.75 g/mL → 95.6 kg; 3% WG at 12% solids, 90% eff → 26.6 kg suspension.',
ref:'Porter SC, Coating of Pharmaceutical Dosage Forms (Remington); coating system supplier technical data; Levin, Pharmaceutical Process Scale-Up (coating chapter).'};
C.blender={t:'Blender load & rotation scale-up',
how:'Enter blender gross volume, fill %, bulk density, and the small vs large blender diameters to get the scaled RPM and blend time for the same number of revolutions.',
i:[['vol','Blender gross volume (L)',1000,'Bin / V / double-cone nameplate volume'],['fill','Fill (% of gross volume)',50,'Commonly about 30–70%; check OEM and validate'],['bd','Blend bulk density (g/mL)',0.55,''],['d1','Small blender diameter (m)',0.4,'Characteristic diameter (vessel)'],['n1','Small blender speed (RPM)',20,''],['t1','Small blend time (min)',10,''],['d2','Large blender diameter (m)',1.2,'']],
fn:function(v){var load=v.vol*v.fill/100*v.bd;var nf=v.n1*Math.sqrt(v.d1/v.d2);var revs=v.n1*v.t1;
return 'Blender load ≈ <b>'+f(load,1)+' kg</b><br>Large-scale RPM (constant Froude) ≈ <b>'+f(nf,1)+' RPM</b><br>Revolutions at small scale = '+f(revs,0)+' → time for same revolutions at '+f(nf,1)+' RPM ≈ <b>'+f(revs/nf,1)+' min</b><br><i>Reading:</i> most bin blenders run at fixed RPM; scale by number of revolutions and confirm with blend uniformity (stratified sampling). Lubrication (Mg stearate) is the most over-blending-sensitive step – keep lubrication revolutions, not minutes, constant.'},
fx:'Load = V × fill × ρ_bulk. Constant Froude: N₂ = N₁√(D₁/D₂). Same revolutions: t₂ = N₁t₁/N₂.',
ex:'1000 L bin at 50% fill, 0.55 g/mL → 275 kg.',
ref:'FDA (2003 draft, withdrawn) Powder Blends and Finished Dosage Units – Stratified In-Process Dosage Unit Sampling; ISPE / PQRI blend uniformity recommendations; Levin, Pharmaceutical Process Scale-Up.'};
var T95=[0,6.314,2.920,2.353,2.132,2.015,1.943,1.895,1.860,1.833,1.812,1.796,1.782,1.771,1.761,1.753,1.746,1.740,1.734,1.729,1.725,1.721,1.717,1.714,1.711,1.708,1.706,1.703,1.701,1.699,1.697];
var T975=[0,12.706,4.303,3.182,2.776,2.571,2.447,2.365,2.306,2.262,2.228,2.201,2.179,2.160,2.145,2.131,2.120,2.110,2.101,2.093,2.086,2.080,2.074,2.069,2.064,2.060,2.056,2.052,2.048,2.045,2.042];
C.shelflife={t:'Shelf-life estimation by regression – ICH Q1E',
how:'Enter stability time points (months) and results for one batch, the specification limit and whether the attribute decreases (assay) or increases (impurity). Gives slope, intercept, the 95% confidence bound and the time where it crosses the limit.',
i:[['x','Time points (months)','0,3,6,9,12,18','Comma separated'],['y','Results (% assay or % impurity)','100.2,99.6,99.1,98.9,98.2,97.5',''],['dir','Attribute','down|Decreasing (assay – lower spec)|up|Increasing (impurity – upper spec)|two|Can go either way (two-sided 95%)',''],['lim','Specification limit','95','e.g. 95.0% assay or 0.5% impurity'],['lt','Long-term data available, X (months)',18,'Period covered by long-term data (X in Q1E Appendix A)'],['cs','Q1E extrapolation case (room-temperature product)','A|A – no significant change at accelerated; little/no change and little variability|B|B – no significant change at accelerated; change/variability, statistical analysis performed|C|C – no significant change at accelerated; change/variability, no statistics|D|D – significant change at accelerated (3–6 months), none at intermediate; statistics performed|E|E – significant change at accelerated (3–6 months), none at intermediate; no statistics|F|F – significant change within first 3 months at accelerated, or at intermediate|','Choose the branch of the ICH Q1E Appendix A decision tree that matches your data']],
fn:function(v){var x=arr(v.x),y=arr(v.y);if(x.length!=y.length||x.length<3)return 'Need ≥3 matching x and y values.';var N=x.length,mx=0,my=0,i;for(i=0;i<N;i++){mx+=x[i];my+=y[i]}mx/=N;my/=N;var sxx=0,sxy=0;for(i=0;i<N;i++){sxx+=(x[i]-mx)*(x[i]-mx);sxy+=(x[i]-mx)*(y[i]-my)}var b=sxy/sxx,a=my-b*mx,sse=0;for(i=0;i<N;i++){var e=y[i]-a-b*x[i];sse+=e*e}var df=N-2,s=Math.sqrt(sse/df),tab=v.dir=='two'?T975:T95,t=df<=30?tab[df]:(v.dir=='two'?1.96:1.645);var r2=1-sse/y.reduce(function(q,yy){return q+(yy-my)*(yy-my)},0);
var sl=null;for(var tt=0;tt<=120;tt+=0.1){var yh=a+b*tt,w=t*s*Math.sqrt(1/N+(tt-mx)*(tt-mx)/sxx);var lo=yh-w,hi=yh+w;if((v.dir=='down'&&lo<v.lim)||(v.dir=='up'&&hi>v.lim)||(v.dir=='two'&&(lo<v.lim&&b<0||hi>v.lim&&b>0))){sl=tt;break}}
var h='Fitted line: y = <b>'+f(a,3)+' + ('+f(b,4)+') × t</b>, R² = '+f(r2,3)+', residual SD = '+f(s,4)+', t('+df+') = '+t+'<br>';
h+=sl===null?'Confidence bound does not cross the limit within 120 months.':'95% confidence bound meets the limit at <b>'+f(sl,1)+' months</b> (mean line alone would cross at '+f((v.lim-a)/b,1)+' months).';
var X=v.lt,cs=v.cs||'A',cap,lab;
if(cs=='A'||cs=='B'){cap=Math.min(2*X,X+12);lab=(cs=='A'?'Q1E 2.4.1.1 / App. A: long-term and accelerated data show little/no change and little variability, no significant change at accelerated → up to 2×X, not more than X + 12 months (statistical analysis normally unnecessary)':'Q1E 2.4.1.2 / App. A: change over time and/or variability, but no significant change at accelerated, and this regression analysis backs the proposal (plus relevant supporting data) → up to 2×X, not more than X + 12 months')}
else if(cs=='C'){cap=Math.min(1.5*X,X+6);lab='Q1E 2.4.1.2 / App. A: change over time and/or variability, no significant change at accelerated, long-term data not amenable to statistics or no analysis done → up to 1.5×X, not more than X + 6 months, if backed by relevant supporting data'}
else if(cs=='D'){cap=Math.min(1.5*X,X+6);lab='Q1E 2.4.2.1 / App. A: significant change at accelerated (between 3 and 6 months), none at intermediate, this statistical analysis backs the proposal → up to 1.5×X, not more than X + 6 months'}
else if(cs=='E'){cap=X+3;lab='Q1E 2.4.2.1 / App. A: significant change at accelerated (between 3 and 6 months), none at intermediate, no statistical analysis → up to X + 3 months, if backed by relevant supporting data'}
else{cap=X;lab='Q1E App. A: significant change at accelerated within the first 3 months, or at the intermediate condition → no extrapolation; the shelf life should not exceed the period covered by long-term data (X), and a shorter period can be called for'}
h+='<br>Extrapolation case: '+lab+'.<br>Q1E extrapolation limit = <b>'+f(cap,1)+' months</b>';
h+=sl===null?' · confidence bound does not cross the limit within 120 months → proposed shelf life = <b>'+f(Math.floor(cap),0)+' months</b> (limited by the Q1E rule; round down to a practical value).':' → proposed shelf life = <b>'+f(Math.floor(Math.min(sl,cap)),0)+' months</b> ('+(sl<cap?'limited by the confidence bound':'limited by the Q1E extrapolation rule')+'; round down to a practical value (e.g., 18/24/30/36 months).';
return h+'<br><i>Reading:</i> the shelf life is where the confidence bound – not the mean – meets the spec. More data points and lower scatter narrow the bound and give longer shelf life. For multiple batches, test poolability (ANCOVA, p = 0.25 for slopes/intercepts) per Q1E; if not poolable, the shortest batch governs.'},
fx:'Least squares: b = Σ(x−x̄)(y−ȳ)/Σ(x−x̄)²; a = ȳ − b·x̄. One-sided 95% bound at t: ŷ ± t(0.95, n−2)·s·√(1/n + (t−x̄)²/Sxx). Shelf life = earliest t where the bound crosses the acceptance criterion.',
ex:'Default data give ≈ 0.15%/month loss; the lower 95% bound meets 95% at ≈ 31.5 months. With X = 18 months long-term data, case A/B allows up to 30 months (2×18 = 36, 18 + 12 = 30) → proposed 30 months; case D gives 1.5×18 = 27 (≤ 24) months; case F gives no extrapolation (18 months).',
ref:'ICH Q1E Evaluation of Stability Data (2003), Section 2.4 & Appendix B; ICH Q1A(R2).'};
C.q3b={t:'ICH Q3B(R2) degradation product thresholds by maximum daily dose',
how:'Enter the maximum daily dose of the drug (from the RLD label). Gives the reporting, identification and qualification thresholds as % and as total daily intake (TDI).',
i:[['mdd','Maximum daily dose (mg/day)',400,'Highest labelled daily dose of the active (as base/active moiety)']],
fn:function(v){var d=v.mdd,rt=d<=1000?0.1:0.05,it,qt,itx,qtx;
function pick(p,ug){var alt=ug/1000/d*100;return [Math.min(p,alt),p+'% or '+ug+' µg TDI']}
if(d<1){it=pick(1.0,5)}else if(d<=10){it=pick(0.5,20)}else if(d<=2000){it=pick(0.2,2000)}else{it=[0.10,'0.10%']}
if(d<10){qt=pick(1.0,50)}else if(d<=100){qt=pick(0.5,200)}else if(d<=2000){qt=pick(0.2,3000)}else{qt=[0.15,'0.15%']}
return '<table><tr><th>Threshold</th><th>Rule for this dose</th><th>Applies (lower of)</th><th>µg/day at MDD</th></tr><tr><td>Reporting</td><td>'+(d<=1000?'≤1 g: 0.1%':'>1 g: 0.05%')+'</td><td><b>'+f(rt,3)+'%</b></td><td>'+f(rt/100*d*1000,1)+'</td></tr><tr><td>Identification</td><td>'+it[1]+'</td><td><b>'+f(it[0],3)+'%</b></td><td>'+f(it[0]/100*d*1000,1)+'</td></tr><tr><td>Qualification</td><td>'+qt[1]+'</td><td><b>'+f(qt[0],3)+'%</b></td><td>'+f(qt[0]/100*d*1000,1)+'</td></tr></table><i>Reading:</i> any degradant ≥ reporting threshold is reported; above identification it must be structurally identified; above qualification it needs safety qualification (e.g., present at that level in the RLD, literature, or tox study). For generics, a degradant at or below the level seen in the RLD at end of shelf life is generally considered qualified (FDA ANDA impurities guidance). Mutagenic impurities follow ICH M7, not Q3B.'},
fx:'Thresholds from ICH Q3B(R2) Attachment 1; where a “% or µg TDI” pair is given, the lower value applies. %-equivalent of a TDI = TDI(mg) ÷ MDD(mg) × 100.',
ex:'MDD 400 mg → reporting 0.1%, identification 0.2% (2 mg TDI = 0.5%, so 0.2% is lower), qualification 0.2% (3 mg = 0.75%).',
ref:'ICH Q3B(R2) Impurities in New Drug Products (2006), Attachment 1; FDA guidance ANDAs: Impurities in Drug Products (2010).'};
C.impurity={t:'Impurity % calculation – area normalisation and external standard with RRF',
how:'Choose the method used in your test procedure. For external standard, enter impurity peak area, mean standard area, concentrations and RRF.',
i:[['m','Method','ext|External standard (diluted API standard) with RRF|norm|Area normalisation (% area)',''],['ai','Impurity peak area',1520,''],['tot','Total area of all peaks (area-% method)',985000,'Sum of all integrated peaks excluding blank/placebo peaks'],['as','Mean standard peak area',5100,'API standard (e.g., diluted to 0.5–1% level)'],['cs','Standard concentration (µg/mL)',1.0,'As active moiety'],['p','Standard potency (%)',99.5,''],['cx','Sample concentration (µg/mL of API at label claim)',1000,'Nominal from LC, average weight and dilution'],['rrf','RRF of impurity',1.0,'Response of impurity ÷ response of API at equal concentration (from validation); use 1.0 if not established'],['lim','Specification limit (%)',0.2,'']],
fn:function(v){var p=v.m=='norm'?v.ai/v.tot*100:(v.ai/(v.as*v.rrf))*(v.cs*v.p/100)/v.cx*100;
return 'Impurity = <b>'+f(p,3)+'%</b> '+(p>v.lim?'→ <b>exceeds</b> limit '+v.lim+'% (OOS – start investigation)':'(within limit '+v.lim+'%)')+'<br><i>Reading:</i> RRF below 1 means the impurity responds weakly – dividing by RRF raises the result, so ignoring a low RRF under-reports. Pharmacopoeias often apply a correction factor (CF = 1/RRF). Area-% assumes all peaks have equal response and is acceptable only when justified (similar chromophore).'},
fx:'Area normalisation: % = Aᵢ/ΣA × 100. External standard: % = (Aᵢ / (A_std × RRF)) × (C_std × P/100) / C_sample × 100.',
ex:'1520/(5100×1.0) × (1.0×0.995)/1000 × 100 = 0.030%.',
ref:'ICH Q2(R2) (validation of RRF / LOQ); ICH Q3B(R2); USP <621> Chromatography; Ph. Eur. 2.2.46.'};
C.f2={t:'f2 similarity factor (and f1) – dissolution profile comparison',
how:'Enter mean % dissolved for reference and test at the same time points. Gives f1, f2 and checks the main conditions for using f2.',
i:[['r','Reference mean % dissolved','18,42,65,82,91','Same time points, e.g. 5,10,15,20,30 min'],['t','Test mean % dissolved','15,38,60,80,90',''],['cv','%CV early point / later points OK?','y|Yes – CV ≤20% at early points and ≤10% at others|n|No – use bootstrap / multivariate',"EMA/FDA conditions for f2"]],
fn:function(v){var R=arr(v.r),T=arr(v.t);if(R.length!=T.length||R.length<3)return 'Need ≥3 matched points.';var k=R.length,notes=[],cut=k,i;
for(i=0;i<k;i++){if(R[i]>=85&&T[i]>=85){cut=i+1;break}}
if(cut<k)notes.push('The first point where both products are ≥85% is point '+cut+'; the '+(k-cut)+' later point(s) were left out (FDA/EMA: only one point after 85% dissolution).');
var calc=function(n){var ss=0,sd=0,sr=0;for(var j=0;j<n;j++){ss+=Math.pow(R[j]-T[j],2);sd+=Math.abs(R[j]-T[j]);sr+=R[j]}return [50*Math.log10(100/Math.sqrt(1+ss/n)),sd/sr*100]};
var c=calc(cut),f2=c[0],f1=c[1];if(cut<k){var all=calc(k);notes.push('Using all '+k+' points would give f2 = '+f(all[0],1)+'.')}
if(R[0]<2&&T[0]<2)notes.push('The first values are ~0% – check that you have not entered the time-0 point (time 0 is excluded from f2).');
if(R[0]>=85&&T[0]>=85)notes.push('Both ≥85% at the first point (≤15 min): profiles are considered similar without f2 (very rapid dissolution).');
if(cut<3)notes.push('Fewer than 3 usable points – f2 is not valid (need ≥3 points, zero excluded).');
if(v.cv=='n')notes.push('Variability too high for f2 – use bootstrap f2 or a model-independent multivariate method.');
return 'Points used: <b>'+cut+'</b> of '+k+'<br>f1 = <b>'+f(f1,1)+'</b> (0–15 similar) &nbsp; f2 = <b>'+f(f2,1)+'</b> → '+(f2>=50?'<b>similar</b> (≥50)':'<b>not similar</b> (<50)')+(notes.length?'<br>⚠ '+notes.join('<br>⚠ '):'')+'<br><i>Reading:</i> f2 = 50 corresponds to about 10% average difference; f2 = 100 is identical. Use ≥12 units each, same apparatus/conditions, ≥3 points (excluding zero).'},
fx:'f2 = 50 × log₁₀{[1 + (1/n)Σ(Rₜ−Tₜ)²]^−0.5 × 100}; f1 = Σ|Rₜ−Tₜ| / ΣRₜ × 100.',
ex:'Default data: Σ(R−T)² = 55, n = 5 → f2 = 50·log₁₀(100/√12) = 73.0 → similar.',
ref:'FDA Dissolution Testing of IR Solid Oral Dosage Forms (1997); EMA Guideline on the Investigation of Bioequivalence, Appendix I; WHO TRS 1003 Annex 6 (2017).'};
C.capsule={t:'Capsule size selection & fill weight',
how:'Pick a capsule size and enter the tapped density of the fill (or plug density). Gives approximate maximum fill weight; enter your target fill to see if it fits.',
i:[['sz','Capsule size','0.68|Size 0 (≈0.68 mL)|1.37|000 (≈1.37 mL)|0.95|00 (≈0.91–0.95 mL)|0.78|0el (≈0.78 mL)|0.50|1 (≈0.50 mL)|0.37|2 (≈0.37 mL)|0.30|3 (≈0.30 mL)|0.21|4 (≈0.21 mL)|0.13|5 (≈0.13 mL)','Approximate body volumes – confirm with your capsule supplier (e.g., Lonza/Capsugel, ACG, Suheung) data sheet'],['td','Tapped density of fill (g/mL)',0.6,'USP <616> method II / plug density for dosator'],['tg','Target fill weight (mg)',350,'']],
fn:function(v){var mx=n(v.sz)*v.td*1000;var fr=v.tg/mx*100;return 'Approx. maximum fill = <b>'+f(mx,0)+' mg</b>; your target uses <b>'+f(fr,0)+'%</b> of capacity. '+(fr>100?'→ choose a larger size or densify (granulate).':fr<60?'→ consider one size smaller (patient compliance) or check weight-variation risk at low fill.':'→ reasonable.')+'<br><i>Reading:</i> dosator/tamping machines compress a plug, so the achievable fill can exceed the tapped-density estimate; confirm on the actual machine.'},
fx:'Max fill (mg) ≈ capsule body volume (mL) × tapped density (g/mL) × 1000.',
ex:'Size 0 (0.68 mL) × 0.6 g/mL ≈ 408 mg.',
ref:'Capsule supplier technical data; USP <616> Bulk and Tapped Density; Podczeck & Jones, Pharmaceutical Capsules (2nd ed.).'};
C.wtvar={t:'Uniformity of weight/mass limits (IP / Ph. Eur. 2.9.5) and older USP tablet table',
how:'Enter average weight and dosage form. Gives the % deviation allowed and the min–max weight band for 20 units.',
i:[['aw','Average weight (mg)',250,''],['df','Dosage form','tab|Uncoated / film-coated tablet|cap|Capsule',''],['ph','Pharmacopoeia','ip|IP / Ph. Eur. 2.9.5|usp|Older USP tablet weight-variation table (historical; not for capsules)','']],
fn:function(v){var w=v.aw,p;if(v.df=='tab'){if(v.ph=='ip'){p=w<=80?10:w<250?7.5:5}else{p=w<=130?10:w<=324?7.5:5}}else{p=v.ph=='ip'?(w<300?10:7.5):null}
if(p===null){var q=w<300?10:7.5;return 'The older USP weight-variation table applied to <b>tablets</b> only – there is no USP weight-variation table for capsules, so no ±% is shown for this choice.<br>Ph. Eur. 2.9.5 / IP rule for capsules: ±'+q+'% (average below 300 mg: ±10%; 300 mg or more: ±7.5%) → '+f(w*(1-q/100),1)+' – '+f(w*(1+q/100),1)+' mg. Current USP <905> Uniformity of Dosage Units (acceptance value, AV ≤ 15) applies to both.'}
return 'Allowed deviation = <b>±'+p+'%</b> → '+f(w*(1-p/100),1)+' – '+f(w*(1+p/100),1)+' mg; no unit outside ±'+(2*p)+'% ('+f(w*(1-2*p/100),1)+' – '+f(w*(1+2*p/100),1)+' mg).<br>Rule: of 20 units, not more than 2 outside ±'+p+'% and none outside ±'+(2*p)+'%.<br><i>Reading:</i> current USP <905> uses content uniformity (acceptance value, AV ≤ 15) by weight variation or by assay of 10 units – the old ±% table is for reference only; check current monographs. In-house IPC limits are usually tighter (e.g., ±3–5%).'},
fx:'Limits = average weight × (1 ± %/100).',ex:'250 mg tablet (IP) → ±5% → 237.5–262.5 mg.',
ref:'Indian Pharmacopoeia – Uniformity of Weight (general chapter; check current IP edition for number); Ph. Eur. 2.9.5 Uniformity of mass of single-dose preparations; USP <905> Uniformity of Dosage Units.'};
/* Plain-language input help and "What this means" for every calculator */
var HELP={
salt:{inp:[
['Label claim (mg of base per unit)','mg','The strength printed on the label, written as the active part (base or acid). Check the product label or the specification.','Any strength, e.g. 5–500 mg','100'],
['MW of salt form','g/mol (no unit needed)','Molecular weight of the API as supplied, including salt and water of hydration. Find it on the API CoA, monograph or vendor specification.','Depends on the molecule','589.7'],
['MW of free base/acid','g/mol','Molecular weight of the active part only (the moiety named on the label). Find it in the monograph or PubChem.','Depends on the molecule','493.6'],
['Assay of API (%)','%','Purity of the API. Copy it from the API Certificate of Analysis (CoA).','Usually 98.0–102.0%','99.6'],
['Assay basis','choice','Look at the CoA: does it say “dried basis”, “anhydrous basis” or “as-is”? Choose the matching option.','–','Dried/anhydrous basis'],
['Water or LOD (%)','%','Water by Karl Fischer or loss on drying, from the CoA. Used only when the assay is on a dried/anhydrous basis.','Often 0.1–5%','0.4'],
['Overage (%)','%','Extra API added to cover losses during manufacture. Use 0 unless an overage is justified in the dossier (ICH Q8).','Usually 0%','0'],
['Batch size (units)','tablets or capsules','Number of units in the planned batch.','e.g. 10,000–1,000,000','100,000']],
prof:'Quantity per unit = label claim × salt factor × 100/assay (× 100/(100 − water) when the assay is on dried basis) × (1 + overage). Document the salt factor and the CoA basis used in the BMR. Recalculate for every new API lot, because assay and water change.'},
formula:{inp:[
['Ingredients (name, value)','mg or %','Type one ingredient per line: name, comma, value. Take values from the development formula or BMR.','–','Drug, 120.43'],
['Values are','choice','Choose “mg per unit” if your numbers are weights per tablet. Choose “% w/w” if they are percentages.','–','mg per unit'],
['Target unit weight (mg)','mg','Weight of one core tablet or capsule fill. Needed only in % mode. Weigh 10–20 units and use the average.','e.g. 80–1200 mg','400'],
['Batch size (units)','tablets or capsules','Number of units in the batch.','e.g. 10,000–1,000,000','100,000']],
prof:'Batch quantity (kg) = mg per unit × batch size ÷ 1,000,000. Check that the total equals the target unit weight and that % w/w adds to 100. Compare each excipient mg per unit with the FDA IID maximum for the same route and dosage form (US).'},
occupancy:{inp:[
['Gross volume of bowl/bin/container (L)','L','Total (nameplate) volume of the RMG bowl, FBD bowl, bin or blender. Find it in the equipment manual or on the nameplate.','Lab 1–25 L; production 100–1200 L','600'],
['Minimum working fill (%)','%','Lowest fill at which the machine mixes or granulates properly. Check the OEM manual.','Often about 30%','30'],
['Maximum working fill (%)','%','Highest fill that still mixes well. Check the OEM manual.','Often about 60–70%','70'],
['Bulk density (g/mL)','g/mL','Pour the blend or granules into a measuring cylinder without tapping and divide mass by volume (USP <616>).','Often 0.3–0.8 g/mL','0.5'],
['Tablets in batch','tablets','Number of tablets planned.','–','300,000'],
['Press stations','number','Number of punch stations on the press turret. See the press manual.','e.g. 8 (lab) to 75','45'],
['Turret speed (RPM)','RPM','Turret speed from the press HMI/display.','Often 20–60 RPM','30'],
['Rotary output','choice','Single-sided presses make one tablet per station per turn; double-sided make two.','–','Single-sided'],
['Press efficiency (%)','%','Share of time the press really runs, allowing for set-up, checks and stops.','Often 70–90%','80']],
prof:'Batch mass = volume × fill % × bulk density. Keep the fill within the OEM working range so mixing and granulation behave like the trials. Press output = stations × RPM × sides × 60 × efficiency; use it for occupancy planning and tech-transfer timelines.'},
tipspeed:{inp:[
['Small-scale impeller diameter (m)','m','Distance from one impeller blade tip to the opposite tip. Take it from the machine drawing or manual, or measure with a tape or scale. Convert cm to m (30 cm = 0.30 m).','Lab about 0.15–0.40 m','0.30'],
['Small-scale impeller speed (RPM)','RPM','Impeller speed used in the lab batch. Read it on the machine HMI/display or batch record.','Often 100–400 RPM at lab scale','250'],
['Large-scale impeller diameter (m)','m','Impeller diameter of the production RMG, from its drawing or manual.','Production about 0.6–1.5 m','1.0'],
['Large-scale available speed (RPM, optional)','RPM','A fixed speed the production RMG offers (slow or fast), from the HMI. Enter 0 to skip.','Often 50–200 RPM','0']],
prof:'High-shear granulators commonly run at tip speeds of about 3–12 m/s (industry experience; confirm with your lab data and OEM). Constant tip speed keeps the shear at the blade tip similar; constant Froude keeps the powder-bed flow pattern similar. If the chosen speed gives a higher tip speed than the lab, expect denser granules, harder tablets and possibly slower dissolution: shorten wet massing or reduce liquid. If it is much lower, expect fines and poor flow: longer massing or more liquid may help. Confirm the end point by power/torque curve, granule PSD, bulk density, LOD and tablet dissolution.'},
dwell:{inp:[
['Pitch circle diameter (mm)','mm','Diameter of the circle through the centres of the punches on the turret. Find it on the press data sheet.','Often 250–600 mm','410'],
['Turret speed (RPM)','RPM','Turret speed from the press HMI/display or batch record.','Often 20–60 RPM','30'],
['Punch head flat length (mm)','mm','Length of the flat part on top of the punch head that touches the compression roller. Take it from the tooling supplier drawing (TSM or EU standard).','Often about 5–13 mm','9.5'],
['Stations','number','Number of punch stations. See the press manual.','8–75','45'],
['Second press PCD (mm, optional)','mm','PCD of the other press, for transfer or scale-up. Enter 0 to skip.','–','0']],
prof:'Dwell time is usually a few to a few tens of milliseconds (about 5–30 ms), depending on press and speed. If dwell time at production speed is much shorter than in R&D (for example below about 50–60% of it) and capping appears, lower the turret speed, increase pre-compression, use extended-dwell tooling, or add a more plastic filler such as MCC or more binder. Compaction-simulator studies show how sensitive the formulation is to speed.'},
coating:{inp:[
['Pan brim volume (L)','L','Volume of the pan up to the brim (where tablets would spill). From the OEM manual.','Pilot about 5–30 L; production 100–600 L','150'],
['Fill (% of brim volume)','%','How full the pan is, as % of brim volume. Check OEM recommendation.','Often about 60–90%','85'],
['Core bulk density (g/mL)','g/mL','Fill a measuring cylinder of known volume with cores and divide mass by volume.','Often 0.6–0.9 g/mL','0.75'],
['Target weight gain (%)','%','Planned coating weight gain. IR film coats are usually 2–4%.','2–4% IR; 6–12% enteric','3'],
['Solids in suspension (% w/w)','%','Solid content of the coating suspension, from the coating supplier.','Often 10–20%','12'],
['Coating efficiency (%)','%','Share of sprayed solids that stays on the tablets. Estimate from past batches.','Often 85–95%','90'],
['Lab/pilot spray rate (g/min)','g/min','Total spray rate in the lab batch, from the batch record or pump setting.','–','40'],
['Lab/pilot pan load (kg)','kg','Core load in the lab pan.','–','10'],
['Guns at small scale','number','Number of spray guns used at small scale.','1–2','1'],
['Guns at large scale','number','Number of spray guns in the production pan.','2–6','4']],
prof:'Keep spray rate per gun, droplet size, gun-to-bed distance and exhaust/bed temperature similar across scales. Scale total spray rate mainly by the number of guns. If the per-gun rate is much higher than in the lab, expect over-wetting: sticking, twinning, logo bridging. If it is too low, expect spray drying and rough “orange peel” coating. Under-loading makes tablets slide instead of tumble, giving uneven coating.'},
blender:{inp:[
['Blender gross volume (L)','L','Nameplate volume of the bin, V-blender or double cone.','–','1000'],
['Fill (% of gross volume)','%','Volume of powder ÷ gross volume × 100.','Commonly about 30–70%','50'],
['Blend bulk density (g/mL)','g/mL','Measure by USP <616> (poured bulk density).','Often 0.3–0.8 g/mL','0.55'],
['Small blender diameter (m)','m','Characteristic diameter of the lab blender vessel, from the drawing or measured.','–','0.4'],
['Small blender speed (RPM)','RPM','Lab blender speed from the HMI or batch record.','Often 10–25 RPM','20'],
['Small blend time (min)','min','Lab blending time from the batch record.','Often 5–20 min','10'],
['Large blender diameter (m)','m','Diameter of the production blender, from the drawing.','–','1.2']],
prof:'Keep fill % and total revolutions the same; Froude scaling (N₂ = N₁√(D₁/D₂)) keeps the flow pattern similar. Confirm with blend uniformity (commonly RSD ≤5% by stratified sampling; check current guidance/SOP) and content uniformity. More revolutions of lubrication can lower hardness and slow dissolution, so control lubricant blending by revolutions.'},
shelflife:{inp:[
['Time points (months)','months','Stability pull times, separated by commas. From the stability protocol.','0, 3, 6, 9, 12, 18, 24, 36','0,3,6,9,12,18'],
['Results (% assay or % impurity)','%','Result at each time point, in the same order. From stability reports.','–','100.2,99.6,99.1,98.9,98.2,97.5'],
['Attribute','choice','Choose decreasing for assay, increasing for an impurity, or two-sided if it can move either way.','–','Decreasing'],
['Specification limit','%','The shelf-life limit for that attribute.','e.g. 95% assay or 0.2% impurity','95'],
['Long-term data available, X (months)','months','How many months of long-term data you have (X in ICH Q1E).','–','18'],
['Q1E extrapolation case','choice','Pick the branch of the ICH Q1E Appendix A decision tree that matches your accelerated and intermediate results.','A–F','A']],
prof:'ICH Q1E uses the 95% confidence bound of the regression line. Extrapolation beyond long-term data is limited by the Q1E Appendix A decision tree (for example up to X + 12 months or 2X, whichever is shorter, in favourable cases; no extrapolation when significant change occurs early at accelerated or at intermediate). The proposed shelf life must be supported by real-time data after filing.'},
q3b:{inp:[
['Maximum daily dose (mg/day)','mg/day','Highest daily dose on the label, as the active moiety. Multiply strength by the maximum number of units per day.','–','400']],
prof:'For a maximum daily dose ≤1 g: reporting 0.1%, identification 0.2% (or 1 mg/day intake, whichever is lower). For >1 g: reporting 0.05%, identification 0.1%. Qualification: 1.0% or 50 µg TDI (≤10 mg dose), 0.5% or 200 µg (10–100 mg), 0.2% or 3 mg (100 mg–2 g), 0.15% (>2 g), whichever is lower. Check ICH Q3B(R2) for the exact table.'},
impurity:{inp:[
['Method','choice','Choose external standard (with RRF) or area normalisation.','–','External standard'],
['Impurity peak area','area units','Area of the impurity peak in the sample chromatogram.','–','1520'],
['Total area of all peaks','area units','Sum of all integrated peaks in area-% method.','–','985,000'],
['Mean standard peak area','area units','Average API peak area in the standard injections.','–','5100'],
['Standard concentration (µg/mL)','µg/mL','Concentration of the API standard, as active moiety.','Often 0.5–1% of sample concentration','1.0'],
['Standard potency (%)','%','Potency of the reference standard from its certificate.','–','99.5'],
['Sample concentration (µg/mL)','µg/mL','Nominal API concentration in the sample solution.','–','1000'],
['RRF of impurity','ratio','Impurity response ÷ API response at the same concentration, from validation. Use 1.0 if not established.','Often 0.5–2','1.0'],
['Specification limit (%)','%','Limit for this impurity.','–','0.2']],
prof:'External standard: impurity % = (A_imp/A_std) × (C_std/C_spl) × (P/100) × (1/RRF) × 100. Apply the reporting threshold for rounding and reporting. Investigate results above the limit as OOS.'},
f2:{inp:[
['Reference mean % dissolved','%','Mean % dissolved of the reference at each time point, separated by commas. Use at least 12 units.','–','18,42,65,82,91'],
['Test mean % dissolved','%','Mean % dissolved of the test, at the same time points.','–','15,38,60,80,90'],
['%CV early point / later points OK?','choice','Check variability: CV ≤20% at early points (≤15 min) and ≤10% later.','–','Yes']],
prof:'f2 is valid only if the conditions are met: ≥12 units each, same conditions, ≥3 time points (excluding zero), only one point after 85% dissolved for both products, and acceptable CV. If both products release ≥85% in 15 min, they are similar without f2. f2 of 50–60 is borderline; aim for ≥60 in development. If variability is high, use bootstrap f2.'},
capsule:{inp:[
['Capsule size','choice','Pick a capsule size. Body volumes are approximate; confirm with your capsule supplier data sheet.','Sizes 000 to 5','Size 0'],
['Tapped density of fill (g/mL)','g/mL','Tapped density of the blend (USP <616>), or plug density for a dosator machine.','Often 0.4–0.9 g/mL','0.6'],
['Target fill weight (mg)','mg','Weight of blend per capsule.','–','350']],
prof:'Approximate fill capacity = body volume × tapped density. Leave a margin, because density varies between lots. Capsules larger than size 00 are generally discouraged by FDA size guidance unless the RLD is larger.'},
wtvar:{inp:[
['Average weight (mg)','mg','Average weight of 20 units.','–','250'],
['Dosage form','choice','Tablet or capsule.','–','Tablet'],
['Pharmacopoeia','choice','Choose IP / Ph. Eur. 2.9.5, or the older USP tablet table.','–','IP / Ph. Eur.']],
prof:'IP/Ph. Eur. 2.9.5: tablets >250 mg ±5% (not more than 2 of 20 outside, none beyond ±10%); 80–250 mg ±7.5%; <80 mg ±10%. Capsules <300 mg ±10%, ≥300 mg ±7.5%. The current USP uses uniformity of dosage units <905> instead of weight variation for release.'}
};

/* engine + search + UI */
function renderCalc(el){var id=el.getAttribute('data-calc'),c=C[id];if(!c)return;var h='<h3 class="calct">🧮 '+c.t+'</h3><p class="how"><b>How to use:</b> '+c.how+'</p><div class="grid">';
c.i.forEach(function(p){var key=p[0],lab=p[1],val=p[2],tip=p[3]||'',ty=p[4];h+='<div><label for="'+id+'_'+key+'" title="'+tip+'">'+lab+(tip?' ⓘ':'')+'</label>';
if(ty=='ta'){h+='<textarea id="'+id+'_'+key+'" title="'+tip+'">'+val+'</textarea>'}else if(typeof val=='string'&&val.indexOf('|')>0){var o=val.split('|');h+='<select id="'+id+'_'+key+'" title="'+tip+'">';for(var k=0;k<o.length;k+=2)h+='<option value="'+o[k]+'">'+o[k+1]+'</option>';h+='</select>'}else{h+='<input id="'+id+'_'+key+'" value="'+val+'" title="'+tip+'" '+(typeof val=='number'?'inputmode="decimal"':'')+'>'}h+='</div>'});
h+='</div>';var H=(typeof HELP!=='undefined')?HELP[id]:null;if(H){h+='<div class="inhelp"><p class="inhelp-t"><b>What to enter in each box</b></p><div class="scrollx" tabindex="0" role="region" aria-label="Input guide '+id+'"><table><thead><tr><th>Input</th><th>Unit</th><th>What to enter, and where to find or measure it</th><th>Typical range</th><th>Example</th></tr></thead><tbody>'+H.inp.map(function(r){return '<tr><td><b>'+r[0]+'</b></td><td>'+r[1]+'</td><td>'+r[2]+'</td><td>'+r[3]+'</td><td>'+r[4]+'</td></tr>'}).join('')+'</tbody></table></div></div>'}
h+='<div class="out" id="'+id+'_out" role="status" aria-live="polite" aria-atomic="false"></div>';if(H){h+='<div class="means"><p class="means-t"><b>What this means</b></p><p><b>Interpretation:</b> '+H.prof+'</p></div>'}h+='<details><summary>Formula, worked example & reference</summary><p><b>Formula:</b> '+c.fx+'</p><p><b>Worked example:</b> '+c.ex+'</p><p class="ref"><b>Reference:</b> '+c.ref+'</p></details>';
if(id=='f2')h+='<p class="toolnote">Need full profile comparison (bootstrap, MSD, graphs)? <a href="https://logichover-ganeshnikam.github.io/dissolution/" target="_blank" rel="noopener">Open the Dissolution Comparison Tool →</a></p>';if(id=='shelflife')h+='<p class="toolnote">For multi-batch stability data, trend analysis of each impurity, assay and water/LOD, and ICH Q1E shelf-life evaluation across conditions: <a href="https://logichover-ganeshnikam.github.io/stability/" target="_blank" rel="noopener">Open the Stability Trend &amp; Shelf-Life Tool →</a></p>';el.innerHTML=h;function run(){var v={};c.i.forEach(function(p){var e=document.getElementById(id+'_'+p[0]);var s=e.value;v[p[0]]=(e.tagName=='INPUT'&&typeof p[2]=='number')?parseFloat(s):s;if(e.tagName=='INPUT'&&typeof p[2]=='string'&&!isNaN(parseFloat(s))&&s.indexOf(',')<0)v[p[0]]=parseFloat(s)});try{document.getElementById(id+'_out').innerHTML=c.fn(v)}catch(e){document.getElementById(id+'_out').textContent='Check inputs: '+e.message}}
el.addEventListener('input',run);el.addEventListener('change',run);run()}
function esc(s){return s.replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}
function terms(q){return q.toLowerCase().replace(/[^\w\s.()<>µ\-]/g,' ').split(/\s+/).filter(function(t){return t.length>0})}
function rx(t){return t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
function search(q){var T=terms(q);if(!T.length)return[];var R=[],RE=T.map(function(t){return new RegExp('(^|[^a-z0-9])'+rx(t),'g')}),ql=q.toLowerCase().trim();IDX.forEach(function(d,k){var tl=d.t.toLowerCase(),bx=d.x.toLowerCase(),s=0;for(var i=0;i<T.length;i++){var m=bx.match(RE[i]),c=m?Math.min(m.length,20):0;RE[i].lastIndex=0;var ti=RE[i].test(tl);RE[i].lastIndex=0;if(!c&&!ti)return;s+=c+(ti?15:0)}if(tl.indexOf(ql)>=0)s+=30;else if(bx.indexOf(ql)>=0)s+=8;if(d.k)s+=d.k;R.push([s,k])});R.sort(function(a,b){return b[0]-a[0]});return R.slice(0,40).map(function(r){return IDX[r[1]]})}
function snip(x,T){var lx=x.toLowerCase(),p=lx.indexOf(T[0]);p=Math.max(0,p-60);var s=esc(x.substr(p,220));T.forEach(function(t){if(t.length<2)return;s=s.replace(new RegExp('('+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'),'<mark>$1</mark>')});return (p>0?'…':'')+s+'…'}
function href(d){return MULTI?(d.p+'#'+d.a):('#'+d.a)}
function markIn(el,T){if(!el)return;document.querySelectorAll('mark.hl').forEach(function(m){m.outerHTML=m.innerHTML});var re=new RegExp('('+T.filter(function(t){return t.length>1}).map(function(t){return t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')','gi');if(!re.source||re.source=='()')return;var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null,false),ns=[];while(w.nextNode())ns.push(w.currentNode);ns.forEach(function(nd){if(nd.parentNode.closest('script,style,textarea,select,.calc .out'))return;if(re.test(nd.nodeValue)){var sp=document.createElement('span');sp.innerHTML=esc(nd.nodeValue).replace(re,'<mark class="hl">$1</mark>');nd.parentNode.replaceChild(sp,nd)}re.lastIndex=0})}
function go(a,T){var el=document.getElementById(a);if(!el)return;var blk=el.closest('.gl')||el.parentElement;if(T)markIn(blk.closest('section')||blk,T);el.scrollIntoView();el.classList.add('flash');setTimeout(function(){el.classList.remove('flash')},2100)}
document.addEventListener('DOMContentLoaded',function(){
document.querySelectorAll('.calc[data-calc]').forEach(renderCalc);
var q=document.getElementById('q'),R=document.getElementById('results'),sel=-1;
function show(){var v=q.value.trim();if(v.length<2){R.style.display='none';return}var T=terms(v),res=search(v);var h='<div class="hd">'+res.length+(res.length==40?'+':'')+' results for “'+esc(v)+'” – Enter opens the first</div>';res.forEach(function(d){h+='<a class="r" href="'+href(d)+'" data-a="'+d.a+'" data-p="'+d.p+'"><b>'+esc(d.t)+'</b> <small>'+esc(d.s)+'</small><small>'+snip(d.x,T)+'</small></a>'});if(!res.length)h+='<div class="hd">No match. Try fewer or different words (e.g. “tip speed”, “Q3B”, “IID”).</div>';R.innerHTML=h;R.style.display='block';sel=-1}
q.addEventListener('input',show);q.addEventListener('focus',show);
q.addEventListener('keydown',function(e){var L=R.querySelectorAll('.r');if(e.key=='ArrowDown'){sel=Math.min(sel+1,L.length-1)}else if(e.key=='ArrowUp'){sel=Math.max(sel-1,0)}else if(e.key=='Enter'){var a=L[sel<0?0:sel];if(a)a.click();return}else if(e.key=='Escape'){R.style.display='none';return}else return;L.forEach(function(x,i){x.classList.toggle('sel',i==sel)});e.preventDefault()});
R.addEventListener('click',function(e){var a=e.target.closest('.r');if(!a)return;R.style.display='none';var T=terms(q.value);if(!MULTI||location.pathname.split('/').pop()==a.getAttribute('data-p')){e.preventDefault();history.replaceState(null,'','#'+a.getAttribute('data-a'));go(a.getAttribute('data-a'),T)}else{try{sessionStorage.setItem('hl',q.value)}catch(x){}}});
document.addEventListener('click',function(e){if(!e.target.closest('#results,#q'))R.style.display='none';if(e.target.closest('nav.side a'))document.querySelector('nav.side').classList.remove('open')});
document.getElementById('menuBtn').onclick=function(){document.querySelector('nav.side').classList.toggle('open')};
var th=document.getElementById('themeBtn');try{if(localStorage.getItem('th')=='dark')document.documentElement.setAttribute('data-theme','dark')}catch(x){}
th.onclick=function(){var d=document.documentElement.getAttribute('data-theme')=='dark';document.documentElement.setAttribute('data-theme',d?'light':'dark');try{localStorage.setItem('th',d?'light':'dark')}catch(x){}};
document.querySelectorAll('[data-filter]').forEach(function(box){var inp=box.querySelector('input.flt'),sels=box.querySelectorAll('select.flt'),items=box.querySelectorAll('.fi');function ap(){var T=terms(inp?inp.value:''),c=0;items.forEach(function(it){var tx=it.textContent.toLowerCase(),ok=T.every(function(t){return tx.indexOf(t)>=0});sels.forEach(function(s){if(s.value&&(' '+it.getAttribute('data-'+s.name)+' ').indexOf(' '+s.value+' ')<0)ok=false});it.style.display=ok?'':'none';if(ok)c++});var cn=box.querySelector('.cnt');if(cn)cn.textContent=c+' shown'}if(inp)inp.addEventListener('input',ap);sels.forEach(function(s){s.addEventListener('change',ap)});ap()});
var hl=null;try{hl=sessionStorage.getItem('hl');sessionStorage.removeItem('hl')}catch(x){}
if(location.hash.length>1)setTimeout(function(){go(decodeURIComponent(location.hash.slice(1)),hl?terms(hl):null)},50);
});
(function(){var KEY='lhfd_disclaimer_v1',m=document.getElementById('lhModal');if(!m)return;
function sget(){try{return sessionStorage.getItem(KEY)}catch(e){return null}}
function sset(){try{sessionStorage.setItem(KEY,'1')}catch(e){}}
var ok=sget()==='1'
if(ok)return;
var prev=document.activeElement,btn=document.getElementById('lhmOk');
m.hidden=false;document.body.style.overflow='hidden';setTimeout(function(){btn.focus()},30);
function focusables(){return Array.prototype.slice.call(m.querySelectorAll('button,a[href]')).filter(function(e){return e.offsetParent!==null})}
document.addEventListener('keydown',function(e){if(m.hidden)return;if(e.key==='Escape'||e.key==='Esc'){e.preventDefault();e.stopPropagation();return}if(e.key==='Tab'){var f=focusables();if(!f.length)return;var i=f.indexOf(document.activeElement);if(e.shiftKey){if(i<=0){f[f.length-1].focus();e.preventDefault()}}else{if(i===f.length-1||i<0){f[0].focus();e.preventDefault()}}}},true);
m.addEventListener('focusout',function(){setTimeout(function(){if(!m.hidden&&!m.contains(document.activeElement))btn.focus()},0)});
function close(){m.hidden=true;document.body.style.overflow='';sset();if(prev&&prev.focus)try{prev.focus()}catch(e){}}
btn.addEventListener('click',close);
document.getElementById('lhmMore').addEventListener('click',function(){var fu=document.getElementById('lhmFull'),o=fu.hidden;fu.hidden=!o;this.setAttribute('aria-expanded',o?'true':'false');this.textContent=o?'Hide full disclaimer':'Read full disclaimer'});
m.addEventListener('click',function(e){var a=e.target.closest('#lhmFull a');if(a)close()});
})();
