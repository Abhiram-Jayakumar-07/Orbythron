// Static release. Each changed script gets a new URL, including on cached clients.
const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path')
const out=path.join(__dirname,'dist')
const read=file=>fs.readFileSync(path.join(__dirname,file))
fs.mkdirSync(out,{recursive:true})
const html=read('index.html').toString().replace(/(src|href)="([\w.-]+\.(?:js|css|svg))(?:\?[^"]*)?"/g,(_,attr,file)=>{
 const data=read(file)
 const id=crypto.createHash('sha256').update(data).digest('hex').slice(0,12)
 const name=file.replace(/\.(\w+)$/,'.'+id+'.$1')
 fs.writeFileSync(path.join(out,name),data)
 return attr+'="'+name+'"'
})
fs.cpSync(path.join(__dirname,'maps'),path.join(out,'maps'),{recursive:true})
fs.writeFileSync(path.join(out,'index.html'),html)
fs.writeFileSync(path.join(out,'_headers'),'/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n')
