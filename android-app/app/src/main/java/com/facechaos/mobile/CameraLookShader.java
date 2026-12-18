package com.facechaos.mobile;

/** Shared edge-aware filter math for preview (AGSL) and camera-only video (GLSL). */
final class CameraLookShader {
 private static final String FILTER="""
 vec4 applyLook(vec2 p){
  vec4 c=sampleAt(p);
  if(strength<=0.0)return c;
  vec3 color=c.rgb;
  if(basic>0.5){
   color=color*(1.0+0.14*strength)+vec3(0.025*strength)+vec3(0.025,0.0,-0.025)*warmth*strength;
   return vec4(clamp(color,0.0,1.0),c.a);
  }
  {
   vec3 a=sampleAt(p+vec2(offset.x,0.0)).rgb;
   vec3 b=sampleAt(p-vec2(offset.x,0.0)).rgb;
   vec3 d=sampleAt(p+vec2(0.0,offset.y)).rgb;
   vec3 e=sampleAt(p-vec2(0.0,offset.y)).rgb;
   float wa=exp(-dot(a-color,a-color)*48.0);
   float wb=exp(-dot(b-color,b-color)*48.0);
   float wd=exp(-dot(d-color,d-color)*48.0);
   float we=exp(-dot(e-color,e-color)*48.0);
   vec3 soft=(color*2.0+a*wa+b*wb+d*wd+e*we)/(2.0+wa+wb+wd+we);
   // Natural retains texture; Smooth attenuates small variations, not silhouettes.
   vec3 detail=clamp(color-soft,vec3(-0.035),vec3(0.035));
   color=mix(color,soft,softness)+detail*(0.22*strength*(1.0-softness));
  }
  // Midtone exposure lift: zero lift at black and white, no milky overlay.
  color=clamp(color,0.0,1.0);
  color+=0.65*strength*color*(vec3(1.0)-color);
  // Mild contrast around mid-grey preserves definition after brightening.
  color=(color-vec3(0.5))*(1.0+0.06*strength)+vec3(0.5);
  color+=vec3(0.025,0.0,-0.025)*warmth*strength;
  return vec4(clamp(color,0.0,1.0),c.a);
 }
 """;
 static String glsl(){return "precision mediump float;varying vec2 vTex;uniform sampler2D uTexture;uniform vec2 offset;uniform float strength;uniform float softness;uniform float warmth;uniform float basic;vec4 sampleAt(vec2 p){return texture2D(uTexture,p);}"+FILTER+"void main(){gl_FragColor=applyLook(vTex);}";}
 static String agsl(){String filter=FILTER.replace("vec2","float2").replace("vec3","float3").replace("vec4","float4");return "uniform shader image;uniform float2 offset;uniform float strength;uniform float softness;uniform float warmth;uniform float basic;float4 sampleAt(float2 p){return image.eval(p);}"+filter+"half4 main(float2 p){return half4(applyLook(p));}";}
}
