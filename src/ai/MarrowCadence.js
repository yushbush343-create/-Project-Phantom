// Hunt-only cadence. Contact, target selection and navigation stay in GhostAI.
const TIMING={pace:.57,tell:.64,burst:.73,recover:1.66};
export class MarrowCadence {
  constructor(){this.reset();}
  reset(){this.phase='pace';this.age=0;this.secondClick=false;}
  enter(phase){this.phase=phase;this.age=0;this.secondClick=false;}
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
    if(this.age>=TIMING[this.phase]){
      const over=this.age-TIMING[this.phase];
      if(this.phase==='pace'){this.enter('tell');signal('click');}
      else if(this.phase==='tell'){this.enter('burst');signal('burst');}
      else if(this.phase==='burst'){this.enter('recover');signal('recover');}
      else this.enter('pace');
      this.age=over;
    }
    return this.phase==='burst'?.88:this.phase==='recover'?-.57:this.phase==='tell'?-.25:0;
  }
}
