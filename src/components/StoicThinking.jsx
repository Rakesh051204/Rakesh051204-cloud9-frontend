import FileAnalysisPanel from './FileAnalysisPanel';
import PerplexityThinking from './PerplexityThinking';
import { buildSearchSteps } from '../lib/fileSteps';

export default function StoicThinking({ steps, sources, images, streaming }) {
  const fileSteps = steps && steps.fileSteps;
  const isFile = false && Array.isArray(fileSteps) && fileSteps.length > 0;
  if (!isFile) return <PerplexityThinking steps={steps} sources={sources} images={images} streaming={streaming} />;
  const live = buildSearchSteps(steps, sources).filter((s) => !/^(checking frame|frame \d+:|reading your file)/i.test(s.title)).map((s) => ({ ...s, live: true }));
  return (
    <FileAnalysisPanel
      mode="file"
      steps={fileSteps.concat(live)}
      seconds={steps && steps.fileSeconds}
      sourceCount={0}
      streaming={streaming}
    />
  );
}