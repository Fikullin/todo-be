const fetch = global.fetch;
(async ()=>{
  const base = 'http://localhost:4000/api';
  try{
    let r = await fetch(base + '/tasks/1762998809349170', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ done: true }) });
    console.log('put status', r.status);
    r = await fetch(base + '/tasks/1762998809349170');
    console.log('after put:', await r.json());
    r = await fetch(base + '/tasks/1762998809349170', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ done: false }) });
    console.log('put back status', r.status);
    r = await fetch(base + '/tasks/1762998809349170');
    console.log('after put back:', await r.json());
  }catch(e){console.error(e);}
})();
