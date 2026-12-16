// Hunt-only cadence. Contact, target selection and navigation stay in GhostAI.
const TIMING={pace:.57,tell:.64,burst:.73,recover:1.66};
export class MarrowCadence {
  constructor(){this.reset();}
  reset(){this.phase='pace';this.age=0;this.secondClick=false;this.recoverExtra=0;}
  enter(phase){this.phase=phase;this.age=0;this.secondClick=false;}
  beginWarning(signal){
    this.enter('tell');signal('click');
  }
  recoverFromStall(signal){
    this.recoverExtra=.68;
    this.enter('recover');signal('recover');
  }
  advance(dt,hasSight,signal) {
    if(!hasSight){
      if(this.phase==='tell'||this.phase==='burst')this.enter('recover');
      else if(this.phase==='pace')this.age=0;
    }
    if(!hasSight&&this.phase==='pace')return 0;
    this.age+=dt;
    if(this.phase==='tell'&&!this.secondClick&&this.age>=.26){
      this.secondClick=true;
      signal('click');
    }
    const length=TIMING[this.phase]+(this.phase==='recover'?this.recoverExtra:0);
    if(this.age>=length){
      const over=this.age-length;
      if(this.phase==='pace')this.beginWarning(signal);
      else if(this.phase==='tell'){this.enter('burst');signal('burst');}
      else if(this.phase==='burst'){this.enter('recover');signal('recover');}
      else {this.recoverExtra=0;this.enter('pace');}
      this.age=over;
    }
    return this.phase==='burst'?.88:this.phase==='recover'?-.57:this.phase==='tell'?-.25:0;
  }
}
