import {GLTFLoader} from '../vendor/examples/jsm/loaders/GLTFLoader.js'
const loader=new GLTFLoader()
const cache=new Map()
// The complete catalogue is bounded. Keep decoded geometry shared across swaps.
export function asset(url,progress){
 if(!cache.has(url)){
  cache.set(url,loader.loadAsync(new URL('../'+url,import.meta.url).href,e=>{
   if(e.lengthComputable&&e.total)progress?.(Math.min(1,e.loaded/e.total))
  }).then(g=>g.scene).catch(error=>{cache.delete(url);throw error}))
 }
 return cache.get(url)
}
