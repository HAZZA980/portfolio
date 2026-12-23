export const categories=['Paint','Wheels','Brakes','Body','Roof','Interior','Review']
export const slots={}
function slot(id,category,label,camera,rows){
 slots[id]={id,category,label,camera,options:rows.map(([id,label,price=0,color])=>({id,label,price:price*100,color}))}
}
slot('paint','Paint','Exterior paint','front',[
 ['rosso','Rosso Sera',0,'#a50c19'],['nero','Nero',0,'#151619'],['bianco','Bianco',0,'#edece6'],['verde','Verde Bosco',1800,'#114534'],['blu','Blu Notte',2200,'#122957'],['argento','Argento Satinato',3600,'#a3a6a8']])
slot('wheels','Wheels','Wheel design','wheels',[
 ['opera','20″ Opera silver'],['turbine','20″ Turbine black',2400],['forgiata','21″ Forgiata bronze',4200]])
slot('brakes','Brakes','Brake calipers','wheels',[
 ['graphite','Graphite',0,'#38383c'],['red','Rosso',650,'#e21714'],['giallo','Giallo',650,'#ffb800'],['bronze','Bronze',850,'#a36a43']])
slot('rear','Body','Rear aero','rear',[['lip','Body-coloured lip'],['ducktail','Carbon ducktail',2100],['wing-fixed','Fixed carbon wing',4800]])
slot('front','Body','Front trim','front',[['standard','Standard lower trim'],['splitter','Carbon splitter',1600]])
slot('sides','Body','Side sills','side',[['standard','Standard sills'],['skirts','Carbon side skirts',1900]])
slot('diffuser','Body','Diffuser','rear',[['standard','Standard insert'],['finned','Carbon diffuser',2300]])
slot('mirrors','Body','Mirror caps','detail',[['painted','Painted caps'],['carbon','Carbon caps',700]])
slot('roof','Roof','Roof panel','roof',[['painted','Painted panel'],['carbon','Carbon roof',3200],['glass','Panoramic glass',4500]])
slot('seats','Interior','Seats','seat',[['touring','Touring'],['sports','Carbon-backed sports seats',5600]])
slot('upholstery','Interior','Upholstery','seat',[['black','Black leather',0,'#232225'],['cognac','Cognac',2800,'#99502b'],['ivory','Ivory',3100,'#eddcc1']])
slot('stitching','Interior','Stitching','seam',[['tonal','Tonal',0,'#454349'],['red','Red',450,'#e42a29'],['ivory','Ivory',450,'#fff5d7']])
slot('steering','Interior','Steering wheel','cabin',[['leather','Leather'],['suede','Carbon and suede',1400]])
export const keys=Object.keys(slots)
export const defaults=Object.freeze(Object.fromEntries(keys.map(k=>[k,slots[k].options[0].id])))
export const partSlots=['wheels','rear','front','sides','diffuser','mirrors','roof','seats','steering']
export const partPath=(k,id)=>'./assets/parts/'+k+'-'+id+'.glb'
export const option=(k,id)=>slots[k].options.find(o=>o.id===id)
export const base=14800000
export const money=p=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:0}).format(p/100)
export const total=b=>keys.reduce((p,k)=>p+option(k,b[k]).price,base)
export const changes=(a,b)=>keys.filter(k=>a[k]!==b[k])
