import React from 'react';
import { BACKLINKS_BY_ID, KNOWLEDGE_NODE_MAP } from '../../data/knowledgeGraphData';

interface TopicCrossLinksProps {
  topicId: string;
  onInspectTopic: (targetTopicId: string) => void;
}

export const TopicCrossLinks: React.FC<TopicCrossLinksProps> = ({
  topicId,
  onInspectTopic,
}) => {
  const node = KNOWLEDGE_NODE_MAP[topicId];
  if (!node) return null;

  const requires = node.requiresIds
    .map((id) => KNOWLEDGE_NODE_MAP[id])
    .filter(Boolean);
  const seeAlso = node.seeAlsoIds
    .map((id) => KNOWLEDGE_NODE_MAP[id])
    .filter(Boolean);
  const backlinks = (BACKLINKS_BY_ID[topicId] || [])
    .filter(
      (id) =>
        id !== topicId &&
        !node.requiresIds.includes(id) &&
        !node.seeAlsoIds.includes(id)
    )
    .map((id) => KNOWLEDGE_NODE_MAP[id])
    .filter(Boolean);

  if (requires.length === 0 && seeAlso.length === 0 && backlinks.length === 0) {
    return null;
  }

  return (
    <div className="pt-1.5 flex flex-col gap-1 text-[11px] leading-relaxed">
      {requires.length > 0 && (
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <span className="font-semibold text-slate-500">Requires:</span>
          {requires.map((target) => (
            <button
              key={`req-${target.id}`}
              type="button"
              onClick={() => onInspectTopic(target.id)}
              className="cursor-pointer font-semibold text-amber-800 hover:text-amber-950 underline decoration-dotted underline-offset-4 text-left"
            >
              {target.title}
              {target.course !== node.course ? ` (${target.courseCode})` : ''}
            </button>
          ))}
        </div>
      )}

      {seeAlso.length > 0 && (
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <span className="font-semibold text-slate-500">See also:</span>
          {seeAlso.map((target) => (
            <button
              key={`see-${target.id}`}
              type="button"
              onClick={() => onInspectTopic(target.id)}
              className="cursor-pointer font-semibold text-sky-700 hover:text-sky-950 underline decoration-dotted underline-offset-4 text-left"
            >
              {target.title}
              {target.course !== node.course ? ` (${target.courseCode})` : ''}
            </button>
          ))}
        </div>
      )}

      {backlinks.length > 0 && (
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <span className="font-semibold text-slate-500">Referenced by:</span>
          {backlinks.slice(0, 4).map((target) => (
            <button
              key={`ref-${target.id}`}
              type="button"
              onClick={() => onInspectTopic(target.id)}
              className="cursor-pointer font-medium text-teal-800 hover:text-teal-950 underline decoration-dotted underline-offset-4 text-left"
            >
              {target.title}
              {target.course !== node.course ? ` (${target.courseCode})` : ''}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
