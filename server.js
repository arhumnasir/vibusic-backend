require('dotenv').config();
const {validateEnv}=require('./src/config/env');const connectDB=require('./src/config/db');
async function start(){
  validateEnv();await connectDB();
  console.log(
  'DATABASE READY:',
  require('mongoose').connection.readyState
);
  const app=require('./src/app');const port=Number(process.env.PORT)||5000;
  const server=app.listen(port,()=>console.log(`Vibusic backend listening on port ${port}`));
  const shutdown=()=>server.close(()=>process.exit(0));
  process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
}
start().catch(err=>{console.error('Startup failed:',err.message);process.exit(1);});
