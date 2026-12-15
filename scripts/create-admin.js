require('dotenv').config();
const mongoose=require('mongoose');
const User=require('../src/models/User');
const auth=require('../src/services/auth.service');
const {validateEnv}=require('../src/config/env');
async function main(){
 validateEnv();
 const email=String(process.env.ADMIN_EMAIL||'').trim().toLowerCase();
 const password=String(process.env.ADMIN_PASSWORD||'');
 const name=String(process.env.ADMIN_NAME||'Vibusic Administrator').trim();
 if(!email||password.length<12)throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) in the environment before running this script.');
 await mongoose.connect(process.env.MONGODB_URI);
 const username=(email.split('@')[0].toLowerCase().replace(/[^a-z0-9_.]/g,'').slice(0,24)||'vibusicadmin');
 let user=await User.findOne({email}).select('+passwordHash +refreshTokens');
 const passwordHash=await auth.hashPassword(password);
 if(user){user.name=name;user.passwordHash=passwordHash;user.role='admin';user.isActive=true;user.refreshTokens=[];await user.save();}
 else {
  let unique=username,n=1;while(await User.exists({username:unique})){unique=`${username}${n++}`;}
  user=await User.create({name,username:unique,email,passwordHash,role:'admin',isActive:true});
 }
 console.log(`Admin account ready: ${user.email} (@${user.username}). Password is not printed.`);
 await mongoose.disconnect();
}
main().catch(async e=>{console.error(e.message);try{await mongoose.disconnect();}catch{}process.exit(1);});
