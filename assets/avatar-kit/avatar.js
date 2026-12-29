(() => {
  'use strict';
  const kit = {"names":{"lion":"Sư Tử Vàng","piglet":"Heo Hồng","frog":"Ếch Xanh","squirrel":"Sóc Bông","owl":"Cú Linh","pelican":"Bồ Nông Lam","crane":"Hạc Hồng","bee":"Ong Vàng","turtle":"Rùa Rơm","spottedDog":"Cún Đốm","floppyDog":"Cún Tai Dài","fluffyPuddle":"Puddle Xù","yellowBuffalo":"Trâu Vàng","whiteCat":"Mèo Trắng","greenRabbit":"Thỏ Xanh","fox":"Cáo","husky":"Husky","purpleRabbit":"Thỏ Tím","milkCow":"Bò Sữa","panda":"Gấu Trúc","pinkBear":"Gấu Hồng","brownCat":"Mèo Nâu","dinosaur":"Khủng Long","capybara":"Capybara","pig":"Heo Hồng","bunny":"Thỏ Vàng","cat":"Mèo Bông","dino":"Khủng Long","poodle":"Poodle Xù","corgi":"Chó Corgi"},"states":{"idle":"Đứng chờ","wave":"Chào đón","talking":"Đang nói","sleepy":"Nhắc học","thinking":"Suy nghĩ","happy":"Vui vẻ","excited":"Phấn khởi","clap":"Vỗ tay","celebrating":"Ăn mừng","encourage":"Động viên","sad":"Buồn","surprised":"Ngạc nhiên","proud":"Tự hào"},"avatars":{"lion":{"size":216,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4,3,2,1,0],"ms":[230,150,160,40,130,50,190,140,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"piglet":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[280,280,280,280,280]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"frog":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"squirrel":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[280,280,280,280,280]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"owl":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"pelican":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"crane":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"bee":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[60,70,60,70,60]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[60,70,60,70,60]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"turtle":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"spottedDog":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"floppyDog":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"fluffyPuddle":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"yellowBuffalo":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"whiteCat":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"greenRabbit":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"fox":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"husky":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"purpleRabbit":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"milkCow":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"panda":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"pinkBear":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"brownCat":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}},"dinosaur":{"size":212,"clips":{"idle":{"row":0,"frames":[0,1,2,3,4],"ms":[2140,70,100,70,120]},"thinking":{"row":1,"frames":[0,1,2,3,4],"ms":[220,220,220,220,220]},"happy":{"row":2,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"celebrating":{"row":3,"frames":[0,1,2,3,4],"ms":[170,170,170,170,170]},"sad":{"row":4,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]},"surprised":{"row":5,"frames":[0,1,2,3,4],"ms":[140,140,140,140,140]},"proud":{"row":6,"frames":[0,1,2,3,4],"ms":[160,160,160,160,160]}}}}};
  const base = new URL('.',document.currentScript.src);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  class Avatar extends HTMLElement {
    static get observedAttributes(){return ['character','state','loop','paused','interactive','outfit','hat','scarf','headphones','glasses','bag','shoes','acc-colors']}
    constructor(){
      super();
      const shadow=this.attachShadow({mode:'open'});
      shadow.innerHTML='<style>:host{display:inline-block;width:var(--avatar-size,128px);vertical-align:middle}canvas{display:block;width:100%;height:auto}</style><canvas></canvas>';
      this.canvas=shadow.querySelector('canvas');
      this.ctx=this.canvas.getContext('2d');
      this.refresh=()=>this.update();
    }
    connectedCallback(){
      this.setAttribute('role','img');
      reduced.addEventListener('change',this.refresh);
      this.update();
    }
    disconnectedCallback(){
      clearTimeout(this.timer);
      reduced.removeEventListener('change',this.refresh);
      this.image=null;
      if(window.TruongNhaAvatar3D)window.TruongNhaAvatar3D.unmount(this);
    }
    attributeChangedCallback(key,old,val){
      if(this.isConnected && old!==val)this.update(key==='paused'||key==='interactive'||key==='outfit'||key==='hat'||key==='scarf'||key==='headphones'||key==='glasses'||key==='bag'||key==='shoes'||key==='acc-colors');
    }
    play(state,loop=false){
      const id=this.getAttribute('character')||'lion';
      const ok3d=window.TruongNhaAvatar3D && window.TruongNhaAvatar3D.is3D(id) && Object.hasOwn(window.TruongNhaAvatar3D.STATES_3D,state);
      if(!Object.hasOwn(kit.states,state) && !ok3d)throw new Error('Trạng thái chưa hỗ trợ');
      this.toggleAttribute('loop',loop);
      this.removeAttribute('paused');
      this.setAttribute('state',state);
      this.update();
    }
    update(resume=false){
      clearTimeout(this.timer);
      const id=this.getAttribute('character')||'lion';
      const state=this.getAttribute('state')||'idle';
      if(window.TruongNhaAvatar3D && window.TruongNhaAvatar3D.is3D(id)){
        this.setAttribute('aria-label',(kit.names[id]||id)+' – '+(kit.states[state]||state));
        this.image=null;
        this.idLoaded=id;
        window.TruongNhaAvatar3D.sync(this,{
          id,state,resume,
          outfit:this.getAttribute('outfit')||'none',
          hat:this.getAttribute('hat')||'none',
          scarf:this.getAttribute('scarf')||'none',
          headphones:this.getAttribute('headphones')||'none',
          glasses:this.getAttribute('glasses')||'none',
          bag:this.getAttribute('bag')||'none',
          shoes:this.getAttribute('shoes')||'none',
          accColors:this.getAttribute('acc-colors')||''
        });
        return;
      }
      if(window.TruongNhaAvatar3D)window.TruongNhaAvatar3D.unmount(this);
      if(!Object.hasOwn(kit.names,id)||!Object.hasOwn(kit.states,state)){
        this.canvas.width=1;this.image=null;
        this.setAttribute('aria-label','Kiểm tra tên bạn đồng hành và trạng thái');return;
      }
      this.setAttribute('aria-label',kit.names[id]+' – '+kit.states[state]);
      const {size,clips}=kit.avatars[id],clip=clips[state];
      if(!resume)this.index=0;
      if(!this.image||this.idLoaded!==id){
        this.idLoaded=id;
        this.canvas.width=this.canvas.height=size;
        const image=this.image=new Image();
        image.onload=()=>{if(image===this.image)this.update()};
        image.onerror=()=>{if(image===this.image)this.dispatchEvent(new Event('avatar-error'))};
        image.src=new URL('sheets/'+id+'.png',base).href;
        return;
      }
      if(!this.image.complete||!this.image.naturalWidth)return;
      const loops=this.hasAttribute('loop')||state==='idle'||state==='thinking'||state==='talking'||state==='sleepy';
      let repeats=id==='bee'&&['happy','celebrating'].includes(state)?3:1;
      const tick=()=>{
        const i=this.index;
        this.ctx.clearRect(0,0,size,size);
        this.ctx.drawImage(this.image,clip.frames[i]*size,clip.row*size,size,size,0,0,size,size);
        if(this.hasAttribute('paused')||reduced.matches)return;
        this.timer=setTimeout(()=>{
          this.index=(i+1)%clip.frames.length;
          if(!this.index&&!loops&&--repeats===0){
            this.setAttribute('state','idle');
            this.dispatchEvent(new CustomEvent('avatar-end',{detail:{id,state}}));
          }else tick();
        },clip.ms[i]);
      };
      tick();
    }
  }
  window.TruongNhaAvatars=kit;
  if(!customElements.get('tn-avatar'))customElements.define('tn-avatar',Avatar);
})();
