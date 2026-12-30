// WebGL2: integrate emissivity and extinction along rays in local galaxy
// coordinates. World units are thousands of light years. Geometry is illustrative.
const galaxyVertex=`#version 300 es
void main(){
vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
gl_Position=vec4(p*2.-1.,0.,1.);
}`
const galaxyFragment=`#version 300 es
precision highp float;
uniform vec3 eyeLocal,forwardDir,sideDir,upDir;
uniform vec2 origin;
uniform float focalPx,seed;
uniform highp sampler2D noiseMap;
uniform int steps;
out vec4 frag;
float noise(vec2 p){return textureLod(noiseMap,(p+0.5)/256.,0.).r;}
float fbm(vec2 p){
mat2 m=mat2(1.72,1.31,-1.31,1.72);
float n=0.;
float a=.51;
for(int i=0;i<5;i++){n+=a*noise(p);p=m*p+3.2;a*=.51;}
return n;}
void main(){
vec2 uv=(gl_FragCoord.xy-origin)/focalPx;
vec3 d=normalize(forwardDir+uv.x*sideDir+uv.y*upDir);
vec3 col=vec3(.0011,.0016,.0035);
float mid=-dot(eyeLocal,d);
vec3 impact=eyeLocal+d*mid;
float r2=dot(impact,impact);
if(r2>4900.||mid< -70.){frag=vec4(.014,.021,.038,1.);return;}
float ds=sqrt(max(0.,4900.-r2));
float nearT=max(-ds,-mid),farT=ds;
float z=d.z;
if(abs(z)>.00001){
float a=(-impact.z-6.)/z,b=(-impact.z+6.)/z;
nearT=max(nearT,min(a,b));farT=min(farT,max(a,b));}
float gap=max(0.,farT-nearT)/float(steps);
float trans=1.;
float jitter=noise(gl_FragCoord.xy)*.42+.29;
float rho=length(impact);
vec3 core=vec3(1.,.73,.47)*(3.55*exp(-rho*.34)+.27*exp(-rho*.108));
float glow=0.;
for(int i=0;i<56;i++){
if(i>=steps||gap==0.)break;
float t=nearT+gap*(float(i)+jitter);
vec3 p=impact+d*t;
float r=length(p.xy);
float edge=1.-smoothstep(43.,67.,r);
if(edge<.001)continue;
vec2 q=p.xy+seed;
float n=fbm(q*.24+vec2(.3,-.27)*p.z);
float dustN=fbm(q*.77+vec2(.66,.41)*p.z);
float spiral=atan(p.y,p.x)-1.65*log(1.+r*r/110.)+(n-.5)*.48;
float arms=cos(spiral*2.);
float density=mix(.24,exp((arms-1.)*5.)+.46*exp((-arms-1.)*6.),smoothstep(3.,13.,r));
float plane=p.z-.48*sin(spiral*2.)*smoothstep(18.,44.,r);
float radial=edge*exp(-r*.043);
float thin=exp(-abs(plane)*1.6);
float young=radial*thin*smoothstep(5.,15.,r)*(.13+3.3*density)*pow(n*1.9,3.);
float old=radial*exp(-abs(p.z)*.69)*(.19+density*.18);
float bar=exp(-length(p*vec3(.091,.35,.52)));
float dust=smoothstep(2.,11.,r)*radial*thin*pow(dustN*1.89,3.)*(.33+2.1*max(0.,cos(4.*spiral+.94)));
float hot=smoothstep(.67,.86,dustN)*young;
vec3 flux=vec3(1.,.61,.34)*(old+.21*bar)+vec3(.27,.48,1.)*young+vec3(2.2,.27,.62)*hot;
col+=trans*flux*gap*.88;
trans*=exp(-gap*dust*1.35);
if(t<0.)glow+=gap*dust;
}
col+=core*exp(-glow*vec3(.65,1.,1.4));
vec3 lit=pow(1.-exp(-col),vec3(.59));
frag=vec4(lit,1.);
}`
const starVertex=`#version 300 es
precision highp float;
layout(location=0) in vec4 pos;
uniform vec3 eyeLocal,forwardDir,sideDir,upDir;
uniform vec2 origin,screen;
uniform float focalPx,pixelScale;
out vec4 light;
void main(){
vec3 v=pos.xyz-eyeLocal;
float d=dot(v,forwardDir);
vec2 pixel=origin+vec2(dot(v,sideDir),dot(v,upDir))*focalPx/max(d,.001);
gl_Position=vec4(pixel/screen*2.-1.,0.,1.);
float power=abs(pos.w);
float s=clamp(focalPx/(max(d,1.)*pixelScale*7.),.1,3.);
gl_PointSize=clamp((1.6+power*3.)*s*pixelScale,1.,22.);
vec3 tint=pos.w<0.?vec3(1.,.74,.48):vec3(.57,.79,1.);
light=vec4(tint,d>0.?min(1.,.04+power)*min(1.,s):0.);
}`
const starFragment=`#version 300 es
precision highp float;
in vec4 light;
out vec4 frag;
void main(){vec2 v=gl_PointCoord-.5;frag=vec4(light.rgb,light.a*(exp(-dot(v,v)*30.)+.09*exp(-dot(v,v)*8.)));}
`
function createVolume(){
let canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
if(!gl||typeof gl.createProgram!=='function')return null
function pipeline(vs,fs){
let p=gl.createProgram()
for(let [type,text] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
let s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s)
if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
gl.attachShader(p,s);gl.deleteShader(s)}
gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
let volume=pipeline(galaxyVertex,galaxyFragment),stars=pipeline(starVertex,starFragment)
gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,Uint8Array.from(dustSeed,v=>255*v))
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
let rnd=rng(414),N=98000,xyz=new Float32Array(N*4)
for(let i=0;i<N;i++){
let young=i%5!==0,r=young?8+rnd()*44:-Math.log(Math.max(.001,rnd()))*9
let angle=young?1.65*Math.log(1+r*r/110)+i%4*PI/2+(rnd()+rnd()-1)*.52:rnd()*T
xyz.set([r*cos(angle),r*sin(angle),(rnd()+rnd()+rnd()-1.5)*(young?1.9:7),(young&&i%3?1:-1)*(.008+rnd()**12*.81)],i*4)}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,xyz,gl.STATIC_DRAW)
gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(0)
return function drawVolume(camera,B,f,quality){
if(gl.isContextLost())return null
let scale=Math.min(Math.max(1,devicePixelRatio),2.5,Math.sqrt((quality?7600000:380000)/(W*L)))
let w=Math.round(W*scale),h=Math.round(L*scale)
if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
gl.viewport(0,0,w,h)
for(let p of [volume,stars]){
gl.useProgram(p)
let u=name=>gl.getUniformLocation(p,name)
gl.uniform3fv(u('eyeLocal'),camera)
B.forEach((v,i)=>gl.uniform3fv(u(['forwardDir','sideDir','upDir'][i]),v))
gl.uniform2f(u('origin'),skyX*scale,h-skyY*scale)
gl.uniform1f(u('focalPx'),f*scale)
if(p===volume){
gl.disable(gl.BLEND);gl.uniform1i(u('steps'),quality?40:13)
gl.uniform1f(u('seed'),diskIndex*14.31);gl.drawArrays(gl.TRIANGLES,0,3)
}else{
gl.uniform2f(u('screen'),w,h);gl.uniform1f(u('pixelScale'),scale)
gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.drawArrays(gl.POINTS,0,N)
}}
return canvas}}
