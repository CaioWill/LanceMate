/* SPDX-License-Identifier: AGPL-3.0-only */
/* The house network on the computer: opens the game server of online/lan.mjs in a process of its own, only when the person
   asks, and talks to it or to the one of another computer. Only a private IPv4, only /lan-api, never a token of the account. */
const http=require("node:http"),{isIPv4}=require("node:net"),{networkInterfaces}=require("node:os");
const PORT=8780, PORTS=5, REQUEST=4096, RESPONSE=64*1024;
const VIRTUAL=/^(docker|br-|veth|virbr|vmnet|vboxnet|tun|tap|wg|zt|tailscale|vEthernet|VirtualBox|VMware|Loopback)/i;

function house(ip) {
  if (!isIPv4(ip)) return false;
  const [first,second]=ip.split(".").map(Number);
  return first===10||first===192&&second===168||first===172&&second>=16&&second<=31;
}
function host(typed) {
  const parts=/^(\d{1,3}(?:\.\d{1,3}){3})(?::(\d{4,5}))?$/.exec(String(typed??""));
  if (!parts||!house(parts[1])) return null;
  const port=Number(parts[2]??PORT);
  return port>=1024&&port<=65535?parts[1]+":"+port:null;
}
const addresses=(all=networkInterfaces())=>Object.entries(all).filter(([name])=>!VIRTUAL.test(name))
  .flatMap(([,list])=>list).filter(entry=>!entry.internal&&house(entry.address)).map(entry=>entry.address);

function send(address,token,body) {
  const where=host(address);
  if (!where||!/^([0-9a-f]{48})?$/.test(token)||typeof body!=="string"||body.length>REQUEST||body&&!/^\{[\s\S]*\}$/.test(body)) return Promise.resolve({status:0,text:""});
  const [hostname,port]=where.split(":"), data=Buffer.from(body);
  return new Promise(answer=>{
    const none=()=>answer({status:0,text:""});
    const request=http.request({hostname,port,path:"/lan-api",method:data.length?"POST":"GET",agent:false,timeout:5000,headers:{Host:where,Origin:"http://"+where,Accept:"application/json",
      ...(data.length?{"Content-Type":"application/json","Content-Length":data.length}:{}),...(token?{Authorization:"Bearer "+token}:{})}},response=>{
      let text="",size=0;
      response.on("data",part=>{size+=part.length;if (size>RESPONSE) request.destroy();else text+=part;});
      response.on("end",()=>/^application\/json/.test(response.headers["content-type"]||"")?answer({status:response.statusCode,text}):none());
      response.on("error",none);
    });
    request.on("timeout",()=>request.destroy());request.on("error",none);request.on("close",none);
    request.end(data.length?data:undefined);
  });
}

/* fork is utilityProcess.fork of Electron; file is online/lan.mjs. */
function lanHost(fork,file) {
  let child=null, address="", starting=null;
  const state=()=>({address,addresses:addresses()});
  function open(ip,port) {
    return new Promise(ready=>{
      const next=fork(file,[ip,String(port)],{stdio:"pipe",serviceName:"LanceMate LAN"});
      let said="", done=false;
      const finish=value=>{if (!done) {done=true;clearTimeout(limit);ready(value);}};
      const limit=setTimeout(()=>{next.kill();finish(false);},6000);
      next.stdout?.on("data",part=>{said+=part;if (/http:\/\/[\d.:]+\/\n/.test(said)) {child=next;address=ip+(port===PORT?"":":"+port);finish(true);}});
      next.stderr?.resume();
      next.on("exit",()=>{if (child===next) {child=null;address="";}finish(false);});
    });
  }
  async function start(wanted) {
    if (child) return state();
    const own=addresses(), ip=own.includes(wanted)?wanted:own[0];
    if (ip) for (let port=PORT;port<PORT+PORTS;port++) if (await open(ip,port)) break;
    return state();
  }
  return {state,send,start:wanted=>starting??=start(wanted).finally(()=>{starting=null;}),
    stop() {const last=child;child=null;address="";last?.kill();return state();}};
}
module.exports={lanHost,send,host,addresses};
