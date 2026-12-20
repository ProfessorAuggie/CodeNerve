import { ArrowUpRight, Play } from 'lucide-react';
import { demosFor } from '../data/topicDemos';
import { getAlgoNerveUrl } from '../data/visualizers';
import './algo-links.css';

interface Props {
  topic: string;
  comparison?: string;
  algorithms?: string[];
}

export function AlgoNerveLinks({topic, algorithms, comparison}: Props) {
  const demos = demosFor(topic, algorithms);
  if (!demos.length) return null;
  return <div className="cn-demos" role="group" aria-label="Related AlgoNerve lessons">
    <strong><Play size={14} fill="currentColor"/>{comparison ? 'Related technique in AlgoNerve' : 'Explore in AlgoNerve'}</strong>
    {comparison && <p>{comparison}</p>}
    <div>{demos.map(demo =>
      <a key={demo.id} href={getAlgoNerveUrl(demo.algorithmId)} target="_blank" rel="noopener noreferrer"
        title={demo.description}>{demo.label}<ArrowUpRight size={14}/>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>)}</div>
  </div>;
}
