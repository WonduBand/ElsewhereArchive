'use strict';
// Inverse orthographic projection. Marker positions use the matching forward transform.
const rad=Math.PI/180;
function project(point,camera){
 const a=point.lat*rad, b=(point.lon-camera.lon)*rad, c=camera.lat*rad;
 const x=Math.cos(a)*Math.sin(b),y=Math.sin(a),z=Math.cos(a)*Math.cos(b);
 return [camera.x+camera.r*x,camera.y-camera.r*(y*Math.cos(c)-z*Math.sin(c)),y*Math.sin(c)+z*Math.cos(c)];
}
function createEarth(canvas,texture){
 const gl=canvas.getContext('webgl',{antialias:false,alpha:true,premultipliedAlpha:false,powerPreference:'low-power'});
 if(!gl)return cpuEarth(canvas,texture);
 const program=gl.createProgram();
 function compile(type,src){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);
 }
 compile(gl.VERTEX_SHADER,'attribute vec2 v; void main(){gl_Position=vec4(v,0.,1.);}');
 compile(gl.FRAGMENT_SHADER,`
 precision highp float;
 uniform sampler2D earth;
 uniform vec3 circle;
 uniform vec3 angle;
 void main(){
   vec2 p=(gl_FragCoord.xy-circle.xy)/circle.z;
   float d=length(p);
   float sun=clamp(.55+.55*p.y-.37*p.x,.08,1.);
   if(d>1.){
     float air=exp(-55.*(d-1.))*.44+exp(-12.*(d-1.))*.11;
     gl_FragColor=vec4(.26,.55,.92,air*sun);
     return;
   }
   float z=sqrt(max(0.,1.-d*d));
   float lat=asin(clamp(p.y*angle.y+z*angle.x,-1.,1.));
   float lon=atan(p.x,z*angle.y-p.y*angle.x)+angle.z;
   vec2 uv=vec2(.5+lon/6.28318530718,.5-lat/3.14159265359);
   vec3 color=texture2D(earth,uv).rgb;
   float air=(pow(d,10.)*.14+pow(d,46.)*.36+pow(d,235.)*.63)*sun;
   color=color*(.66+.39*sun+.13*z)+air*vec3(.39,.68,1.);
   gl_FragColor=vec4(color,1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const v=gl.getAttribLocation(program,'v');
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<texture.width)texture=scaled(texture,2048);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const circle=gl.getUniformLocation(program,'circle'),angle=gl.getUniformLocation(program,'angle');
 return function(c){
  const s=Math.min(devicePixelRatio||1,2,2560/c.w,2250/c.h);
  size(canvas,c,s);gl.viewport(0,0,canvas.width,canvas.height);
  gl.uniform3f(circle,c.x*s,canvas.height-c.y*s,c.r*s);
  gl.uniform3f(angle,Math.sin(c.lat*rad),Math.cos(c.lat*rad),c.lon*rad);
  gl.drawArrays(gl.TRIANGLES,0,3);
 };
}
function size(canvas,c,s){
 const w=Math.round(c.w*s),h=Math.round(c.h*s);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
}
function scaled(image,width){
 const t=document.createElement('canvas');t.width=width;t.height=width/2;
 t.getContext('2d').drawImage(image,0,0,width,width/2);return t;
}
// Software fallback for devices with WebGL disabled.
function cpuEarth(canvas,image){
 const map=scaled(image,2048).getContext('2d').getImageData(0,0,2048,1024).data;
 const ctx=canvas.getContext('2d');
 return function(c,moving){
  const s=Math.min(1.5,Math.sqrt((moving?155000:1000000)/(c.w*c.h)));
  size(canvas,c,s);
  const w=canvas.width,h=canvas.height,frame=ctx.createImageData(w,h),out=frame.data;
  const a=Math.sin(c.lat*rad),b=Math.cos(c.lat*rad),u=c.lon*rad;
  for(let j=0;j<h;j++){
   const y=(c.y-j/s)/c.r;
   for(let i=0;i<w;i++){
    let x=(i/s-c.x)/c.r,d=x*x+y*y,k=4*(j*w+i);
    if(d>1)continue;
    const z=Math.sqrt(1-d),lon=Math.atan2(x,z*b-y*a)+u,lat=Math.asin(Math.max(-1,Math.min(1,y*b+z*a)));
    const m=4*((Math.min(1023,Math.floor(512-1024*lat/Math.PI))<<11)+(Math.floor(1024+1024*lon/Math.PI)&2047));
    const glow=d>.7?Math.pow(d,20)*(.7+.4*y-.3*x):0;
    out[k]=map[m]+glow*65;out[k+1]=map[m+1]+glow*114;out[k+2]=map[m+2]+glow*177;out[k+3]=255;
   }
  }
  ctx.putImageData(frame,0,0);
 };
}
