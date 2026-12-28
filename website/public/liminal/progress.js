// 3.2 to After Rain. Each pair is [old index, change in index from here].
// Matched by source paragraph and fragment, within the same chapter or scene.
// Keys 00..14 are prose. Other keys are game scene identifiers.
const offsets = {
  "10": [[19, 4], [44, 6], [62, 7], [70, 8], [113, 9], [128, 11]],
  "11": [[25, 2], [35, 4], [42, 7], [68, 9], [80, 11]],
  "12": [[23, 3], [79, 5], [135, 8], [137, 9], [165, 10], [166, 12]],
  "13": [[43, 2], [137, 7], [144, 9], [154, 11]],
  "14": [[63, 3], [105, 5], [125, 8], [135, 12], [138, 14], [147, 15], [156, 17]],
  "open": [[10, -1], [11, 0], [15, 4], [28, 7], [33, 12], [39, 13], [41, 14]],
  "c01": [[6, 4], [17, 6], [20, 8], [27, 11], [29, 10], [30, 16], [52, 17], [53, 19], [75, 23]],
  "c01_1": [[11, 6], [23, 7], [35, 10], [69, 12]],
  "c02": [[42, 4], [49, 6], [50, 11], [71, 12], [86, 15], [120, 18], [123, 23], [149, 25], [173, 26]],
  "c03": [[9, 2], [14, 6]],
  "c03_1": [[3, 2], [18, 4], [36, 7], [72, 9], [105, 10], [144, 12]],
  "c04": [[54, -1], [55, 3]],
  "c04_1": [[30, 3], [40, 7], [51, 9], [89, 12], [129, 14], [162, 15]],
  "c05": [[21, 3], [36, 10], [100, 16]],
  "c05_1": [[4, 2], [9, 5], [75, 9]],
  "c06": [[4, 4], [98, 8], [112, 12], [116, 17], [125, 19], [134, 21]],
  "c07_1": [[19, 3], [26, 4], [47, 9], [61, 15], [91, 19]],
  "c08": [[32, 3], [43, 7], [53, 14], [72, 20], [122, 24]],
  "c09": [[21, 2], [22, 3], [27, 4], [66, 7]],
  "c09_1": [[10, 7], [81, 10]],
  "c10_1": [[30, 4], [61, 6], [69, 8]],
  "c10_2": [[33, 2], [54, 5]],
  "c11": [[29, 3], [42, 7], [51, 11], [86, 14], [103, 18]],
  "c12": [[30, 5], [101, 9]],
  "c12_1": [[32, 5], [35, 8], [68, 10], [69, 14]],
  "c13_1": [[31, 5]],
  "c13_2": [[94, 7], [102, 10], [113, 13]],
  "c14": [[82, 4], [133, 8], [157, 12], [167, 16], [171, 18], [180, 20], [190, 24]],
  "00": [[6, 1], [9, 3], [18, 5], [22, 8], [29, 9]],
  "01": [[3, 2], [10, 3], [11, 4], [18, 7], [20, 10], [35, 12], [52, 15], [84, 19], [91, 20], [101, 23], [129, 24]],
  "02": [[35, 2], [42, 3], [44, 6], [61, 7], [74, 9], [105, 11], [107, 16], [127, 17], [147, 18]],
  "03": [[5, 1], [9, 5], [20, 7], [32, 8], [47, 10], [81, 11], [110, 12], [146, 13]],
  "04": [[43, 3], [83, 5], [89, 8], [99, 10], [127, 11], [158, 12], [184, 13]],
  "05": [[18, 2], [31, 7], [78, 10], [87, 11], [90, 13], [142, 15]],
  "06": [[2, 2], [77, 4], [90, 6], [92, 9], [99, 10], [105, 12]],
  "07": [[40, 2], [43, 3], [60, 6], [70, 11], [100, 13]],
  "08": [[25, 2], [32, 4], [37, 10], [51, 15], [93, 17]],
  "09": [[18, 1], [19, 2], [23, 3], [56, 5], [81, 9], [133, 12]],
}
function migrateProgress(kind, old) {
  function move(id, index) {
    const shift = offsets[id]?.findLast(([start]) => index >= start)?.[1] || 0
    return Math.max(0, index + shift)
  }
  function page(entry) {
    return { ...entry, p: move(entry.id, entry.p) }
  }
  if (kind === 'marks') return old.map(page)
  if (kind === 'read') return page(old)
  if (kind !== 'case') return old
  const step = scenes[old.id] ? move(old.id, old.step) : old.step
  const log = (old.log || []).map(item => {
    const [id,index] = item.split('.')
    return id+'.'+move(id,Number(index))
  })
  return migrateGame41({...old, step, log})
}

// 4.0 to 4.1. Paragraphs stay in order. When a paragraph lost a screen,
// an old save on that screen resumes at its last remaining fragment.
const shorterScenes = {

}
function revisedBeat(id,index) {
 if(!Object.hasOwn(scenes,id))return index
 const delta=shorterScenes[id]?.findLast(([start])=>index>=start)?.[1]||0
 return clamp(index+delta,0,scenes[id].length-1)
}
function originalBeat(id,step){
 // Rehearsal takes were keyed by 4.0 screen number.
 let previous=step
 for(const [start,shift] of shorterScenes[id]||[]){
   if(previous<start)break
   if(step<start+shift)return 'new-'+step
   previous=step-shift
 }
 return previous
}
function migrateGame41(old) {
 const step=revisedBeat(old.id,old.step||0)
 const log=(old.log||[]).map(item=>{
   const [id,n]=item.split('.')
   return id+'.'+revisedBeat(id,Number(n))
 })
 return {...old,step,log}
}
