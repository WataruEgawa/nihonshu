import {mkdir,cp,copyFile,writeFile} from "node:fs/promises";
import {readdir} from "node:fs/promises";
const urls=["https://v3b.fal.media/files/b/0ab55c16/NEehdxos8JYoW76o29CEs_EA7A7269-4856-41EF-B64C-2B2C86FBC242.webp","https://v3b.fal.media/files/b/0ab55c17/VlabOkF28AlMQY2K9qztg_438802FC-A3BC-4A52-A471-353DC8FA087F.webp","https://v3b.fal.media/files/b/0ab55c18/dhIUdoJ5ZUE23wZ5Pp2qF_00CFE9D8-FEE1-44E2-884A-5DF0D3E1DAF2.webp","https://v3b.fal.media/files/b/0ab55c18/etLRY4pOMPqEeJJnYecpU_56115705-002A-490A-9603-0BEDA379AEC0.webp"], names=["title-wide","title-tall","home-wide","home-tall"];
await mkdir("public",{recursive:true});
for(const f of await readdir(".")){if(/^(index\.html|manifest\.webmanifest|sw\.js|icon\.svg|v\d+\.(js|css))$/.test(f))await copyFile(f,"public/"+f)}
await cp("assets","public/assets",{recursive:true});
for(let i=0;i<urls.length;i++){try{const r=await fetch(urls[i],{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error("HTTP "+r.status);const b=Buffer.from(await r.arrayBuffer());if(b.length<10000||b.toString("ascii",0,4)!=="RIFF"||b.toString("ascii",8,12)!=="WEBP")throw Error("invalid WebP");await writeFile("public/assets/ui-"+names[i]+".webp",b);console.log(names[i],b.length)}catch(e){console.warn("Image fallback:",names[i],String(e))}}
