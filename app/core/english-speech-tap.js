/* SPDX-License-Identifier: AGPL-3.0-only */
/* Passa o som do microfone para a página, em pedaços de cerca de 20 ms. Não grava nem envia nada. */
class SpeechTap extends AudioWorkletProcessor{
  constructor(){super();this.buffer=new Float32Array(Math.round(sampleRate/50));this.at=0;}
  process(inputs){
    const x=inputs[0]?.[0];
    if(x)for(const v of x){this.buffer[this.at++]=v;if(this.at===this.buffer.length){this.port.postMessage(this.buffer.slice());this.at=0;}}
    return true;
  }
}
registerProcessor("speech-tap",SpeechTap);
