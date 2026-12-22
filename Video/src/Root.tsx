import { MyComposition } from "./Composition";
import { LongVideoComposition } from "./LongVideo";
import { SentencePreviewComposition } from "./SentencePreview";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <LongVideoComposition />
      <SentencePreviewComposition />
    </>
  );
};