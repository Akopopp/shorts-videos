// Registers the video chosen by the VIDEO env var (render.command asks). Story = src/videos/<VIDEO>/.
// STYLE KIT v1: + "CharSheet" (9:16 still sheet; use it with VIDEO=14_stylekit).
import {Composition} from 'remotion';
import {Video, TOTAL} from './engine/render/Video';
export const Root = () => (<>
  <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
  <Composition id="Wide" component={Video} durationInFrames={TOTAL} fps={30} width={2560} height={1440} />
  <Composition id="Preview" component={Video} durationInFrames={TOTAL} fps={30} width={540} height={960} />
  <Composition id="CharSheet" component={Video} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
</>);


