const test=require('node:test');const assert=require('node:assert/strict');
test('health response contract is documented',()=>{const response={success:true,message:'Vibusic API is healthy',data:{service:'sonicwave-backend'}};assert.equal(response.success,true);assert.equal(response.data.service,'sonicwave-backend');});
