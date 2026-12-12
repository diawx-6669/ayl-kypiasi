import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Lightbulb } from 'lucide-react';
import type { AgentMood } from '../types/game';
import { playClick } from '../utils/soundFx';

interface AgentProps {
  message: string;
  mood: AgentMood;
  canRequestHint?: boolean;
  soundMuted: boolean;
  onRequestHint?: () => void;
}

export function Agent({message, mood, canRequestHint, soundMuted, onRequestHint}: AgentProps) {
  const [open, setOpen] = useState(false);
  return <aside className="aq-agent" data-testid="maral-agent" aria-label="Марал апай">
    <button type="button" aria-label={open?'Свернуть диалог Марал апай':'Открыть подсказку Марал апай'} aria-expanded={open} onClick={()=>{playClick(soundMuted);setOpen(!open);}}>
      <img src="/motion/maral.svg" alt="" />
      <span>{open?<ChevronDown size={13}/>:<Lightbulb size={13}/>}</span>
    </button>
    <AnimatePresence>
      {open && <motion.div role="status" key={message} initial={{opacity:0,y:10,scale:.95}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:6}} transition={{type:'spring',stiffness:380,damping:30}}>
        <strong>Марал апай</strong>
        <small>{{guiding:'Наставник',celebrating:'Браво!',thinking:'Подсказка',warning:'Проверь факты'}[mood]}</small>
        <p>{message}</p>
        {canRequestHint && <button type="button" className="aq-btn aq-main" onClick={onRequestHint}><Lightbulb size={15}/>Дай подсказку</button>}
      </motion.div>}
    </AnimatePresence>
  </aside>;
}
