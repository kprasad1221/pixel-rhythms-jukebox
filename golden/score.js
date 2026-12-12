// The three cuts share timecode. Frame numbers use 24 fps and exclusive out points.
// A take is [pad name, picture source, engraved symbol]. v04 supplies all audio.
const Golden = (() => {
  const cues = [
    [0,320, [['Petals',4,'petal'], ['Jellyfish',3,'jelly'], ['Halo','light','sun']]],
    [320,640, [['Shore',4,'shore'], ['Sun Well',5,'well'], ['Reflections',3,'waves']]],
    [640,1080, [['Orchard',4,'leaf'], ['Lux Harp',5,'harp'], ['Roots',3,'root']]],
    [1080,1280, [['Bell Vault',4,'bell'], ['Aurora',5,'aurora'], ['Through Glass',3,'glass']]],
    [1440,2080, [['Return',4,'ring'], ['Spiral',3,'spiral'], ['Moon Tide',5,'moon']]]
  ].map(([start,end,takes])=>({start:start/24,end:end/24,takes}));
  const duration=2240/24;
  const keys=['12345','QWERT','ASDFG'];
  function active(time){return cues.findIndex(c=>time>=c.start && time<c.end)}
  function ahead(time){return cues.findIndex(c=>c.start>time)}
  function picture(time,choices){
    const i=active(time);
    return i<0 ? 4 : cues[i].takes[choices[i]][1];
  }
  return {cues,duration,keys,active,ahead,picture};
})();
if(typeof module!=='undefined')module.exports=Golden;
