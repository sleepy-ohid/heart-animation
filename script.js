const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

function resize(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resize();

window.addEventListener("resize",resize);

const config={
    color:"#00ff66",
    multiColor:true,
    size:1.4,
    particleCount:1400,
    speed:1.1,
    glow:18,
    trail:0.15,
    heartScale:6
};

// same palette as the lotus flower artifact
const palette=["#f5c518","#2ecc71","#4d6bf0","#e0455a"];

const gui=new dat.GUI();

gui.add(config,"multiColor").name("Multi-color").onChange(()=>{
    particles.forEach(p=>p.reset());
});
gui.addColor(config,"color").name("Color (if off)");
gui.add(config,"size",1,2);
gui.add(config,"particleCount",100,1200,10);
gui.add(config,"speed",0.2,5,0.1);
gui.add(config,"glow",0,50,1);
gui.add(config,"trail",0.01,0.3,0.01);
gui.add(config,"heartScale",2,30,1).onChange(()=>{
    createHeart();
    particles.forEach(p=>p.reset());
});

let heart=[];

function createHeart(){

    heart=[];

    for(let t=0;t<Math.PI*2;t+=0.015){

        let x=
        16*Math.pow(Math.sin(t),3);

        let y=
        13*Math.cos(t)
        -5*Math.cos(2*t)
        -2*Math.cos(3*t)
        -Math.cos(4*t);

        heart.push({
            x:x*config.heartScale,
            y:-y*config.heartScale
        });

    }

}

createHeart();

class Particle{

    constructor(){

        this.reset();

    }

    reset(){

        let p=
        heart[Math.floor(Math.random()*heart.length)];

        this.x=
        canvas.width/2+p.x;

        this.y=
        canvas.height/2+p.y;

        this.tx=this.x;
        this.ty=this.y;

        // short, gentle wander instead of long flung streaks
        this.vx=(Math.random()-0.5)*0.6;
        this.vy=(Math.random()-0.5)*0.6;

        this.life=
        Math.random()*150+50;

        this.color=
        config.multiColor
            ? palette[Math.floor(Math.random()*palette.length)]
            : config.color;

        // per-particle size variation, so the heart sparkles instead
        // of every dot looking identical
        this.sizeMult=0.6+Math.random()*0.8;

    }

    update(){

    this.life--;

    this.tx += (this.x - this.tx) * 0.14;
    this.ty += (this.y - this.ty) * 0.14;

    this.x += this.vx * config.speed;
    this.y += this.vy * config.speed;

    this.vx *= 0.94;
    this.vy *= 0.94;

    // gentle push away from the pointer/finger, fading with distance
    const dx=this.tx-mouse.x;
    const dy=this.ty-mouse.y;
    const dist=Math.sqrt(dx*dx+dy*dy);
    const radius=120;

    if(dist<radius && dist>0.01){
        const force=(1-dist/radius)*3;
        this.tx += (dx/dist)*force;
        this.ty += (dy/dist)*force;
    }

    if(this.life<=0){

        this.reset();

    }

}

draw(){

    ctx.beginPath();

    ctx.fillStyle=this.color;

    ctx.shadowColor=this.color;
    ctx.shadowBlur=config.glow;

    ctx.arc(
        this.tx,
        this.ty,
        config.size*this.sizeMult,
        0,
        Math.PI*2
    );

    ctx.fill();

}

}

let particles=[];

function init(){

    createHeart();

    particles=[];

    for(let i=0;i<config.particleCount;i++){

        particles.push(new Particle());

    }

}

init();

const mouse={

    x:canvas.width/2,
    y:canvas.height/2

};

window.addEventListener("mousemove",e=>{

    mouse.x=e.clientX;
    mouse.y=e.clientY;

});

window.addEventListener("touchmove",e=>{

    if(e.touches[0]){
        mouse.x=e.touches[0].clientX;
        mouse.y=e.touches[0].clientY;
    }

},{passive:true});

let beat=0;

function heartbeatPulse(t){
    // two quick pulses ("lub-dub") followed by a rest, like a real heartbeat
    const cycle=t%1;
    const lub=Math.exp(-Math.pow((cycle-0.05)*22,2));
    const dub=Math.exp(-Math.pow((cycle-0.22)*22,2))*0.7;
    return lub+dub;
}

function animate(){

    requestAnimationFrame(animate);

    beat += 0.012;

    const scale = 1 + heartbeatPulse(beat)*0.09;

    ctx.fillStyle = `rgba(0,0,0,${config.trail})`;
    ctx.fillRect(0,0,canvas.width,canvas.height);

    ctx.save();

    ctx.translate(canvas.width/2,canvas.height/2);
    ctx.scale(scale,scale);
    ctx.translate(-canvas.width/2,-canvas.height/2);

    ctx.globalCompositeOperation = "lighter";

    particles.forEach(p=>{
        p.update();
        p.draw();
    });

    ctx.restore();

}

animate();
