import {Composition} from 'remotion';
import {HexagonBattle} from './HexagonBattle';

export const RemotionRoot = () => {
  return (
    <Composition
      id="HexagonBattle"
      component={HexagonBattle}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
