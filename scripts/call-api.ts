// use require to avoid ts-node extension issues
const { GET } = require('../app/api/data/route');

(async ()=>{
  const res = await GET();
  const json = await res.json();
  console.log('winnerStats length', json.winnerStats?.length);
  console.log(json.winnerStats?.slice(0,5));
})();