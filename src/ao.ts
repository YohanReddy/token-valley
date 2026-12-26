// Ambient occlusion from the depth buffer: soft contact shadows where walls meet ground, under awnings, between trees.
// Half resolution, sixteen taps in a turning spiral, then a depth-aware blur as it is multiplied over the picture.
import * as THREE from 'three'
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'

const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
const HEAD = `varying vec2 v;uniform sampler2D tDepth;uniform vec2 px;uniform float near,far;
float dist(vec2 u){float z=texture2D(tDepth,u).r;return near*far/(far-z*(far-near));}`
export class AOPass extends Pass {
  camera: THREE.PerspectiveCamera; strength: number; rt: THREE.WebGLRenderTarget; a: THREE.ShaderMaterial; b: THREE.ShaderMaterial; q: FullScreenQuad
  constructor(camera: THREE.PerspectiveCamera) {
    super(); this.camera = camera; this.strength = 1
    this.rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })
    this.a = new THREE.ShaderMaterial({ uniforms: { tDepth: { value: null }, px: { value: new THREE.Vector2() }, near: { value: 1 }, far: { value: 1 }, k: { value: new THREE.Vector2() }, rad: { value: 1.5 } }, vertexShader: VS, depthTest: false, depthWrite: false, fragmentShader: HEAD + `
      uniform vec2 k;uniform float rad;
      vec3 at(vec2 u){float d=dist(u);return vec3((u*2.-1.)*k*d,-d);}
      void main(){vec3 p=at(v);if(-p.z>far*.9){gl_FragColor=vec4(1.,-p.z,0.,1.);return;}
        vec3 r=at(v+vec2(px.x,0.)),l=at(v-vec2(px.x,0.)),t=at(v+vec2(0.,px.y)),b=at(v-vec2(0.,px.y));
        vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(p.z-b.z)?t-p:p-b,n=normalize(cross(dx,dy));
        float g=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*6.2832,o=0.;vec2 s=rad/(-p.z*k)*.5;
        for(int i=0;i<16;i++){float f=(float(i)+.5)/16.,a=g+float(i)*2.4;vec3 q=at(v+vec2(cos(a),sin(a))*s*sqrt(f))-p;float d=length(q);o+=max(0.,dot(n,q)/(d+.001)-.12)*smoothstep(rad*1.6,rad*.3,d);}
        gl_FragColor=vec4(clamp(1.-o/16.*2.3,0.,1.),-p.z,0.,1.);}` })
    this.b = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, tAO: { value: null }, tDepth: { value: null }, px: { value: new THREE.Vector2() }, near: { value: 1 }, far: { value: 1 }, amt: { value: 1 } }, vertexShader: VS, depthTest: false, depthWrite: false, fragmentShader: HEAD + `
      uniform sampler2D tDiffuse,tAO;uniform float amt;
      void main(){float d=dist(v),w=0.,o=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 s=texture2D(tAO,v+vec2(x,y)*px).rg;float q=1./(1.+abs(s.g-d)*6.);o+=s.r*q;w+=q;}
        o=mix(1.,o/w,amt);vec4 c=texture2D(tDiffuse,v);gl_FragColor=vec4(c.rgb*mix(vec3(.16,.14,.2),vec3(1.),o),c.a);}` })
    this.q = new FullScreenQuad()
  }
  setSize(w: number, h: number) { this.rt.setSize(Math.ceil(w / 2), Math.ceil(h / 2)); for (const m of [this.a, this.b]) m.uniforms.px.value.set(2 / w, 2 / h) }
  render(renderer: THREE.WebGLRenderer, write: THREE.WebGLRenderTarget, read: THREE.WebGLRenderTarget) {
    const c = this.camera, t = Math.tan(c.fov * Math.PI / 360) / c.zoom
    for (const m of [this.a, this.b]) { m.uniforms.tDepth.value = read.depthTexture; m.uniforms.near.value = c.near; m.uniforms.far.value = c.far } this.a.uniforms.k.value.set(t * c.aspect, t)
    this.q.material = this.a; renderer.setRenderTarget(this.rt); this.q.render(renderer)
    this.b.uniforms.tDiffuse.value = read.texture; this.b.uniforms.tAO.value = this.rt.texture; this.b.uniforms.amt.value = this.strength; this.q.material = this.b; renderer.setRenderTarget(this.renderToScreen ? null : write); this.q.render(renderer)
  }
}
