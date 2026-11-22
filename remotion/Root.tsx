import { Composition, Still } from 'remotion';
import { WatchmanSheet } from './WatchmanSheet';
import { Episode, episodeMetadata } from './Episode';
import { Case1Episode, case1Metadata } from './Case1';
import { EfisheryC1, efC1Metadata } from './EfisheryC1';
import { BANNER, LateShiftBanner, PaperTigersBanner } from './Brand';
import { AiThumb, CountryFraudThumb, FraudThumb, HorrorThumb, HorrorThumbB, THUMB } from './Thumbs';
import { Crossing, CROSSING } from './Crossing';
import { Explainer, EXPLAINER } from './Explainer';
import { TEST_3D, Test3DScene } from './Test3DScene';
import { TEST_25D, Test25D } from './Test25D';
import { DEMO_BORDER, DemoBorder } from './DemoBorder';

export function RemotionRoot() {
  return (
    <>
      <Composition id="Ep02Full" component={Case1Episode} fps={30} width={1920} height={1080} durationInFrames={300} defaultProps={{ ep: 'ep02-full', gap: 0.45 }} calculateMetadata={case1Metadata} />
      <Composition id="Ep02C1" component={Case1Episode} fps={30} width={1920} height={1080} durationInFrames={300} defaultProps={{ ep: 'ep02-c1', gap: 0.1 }} calculateMetadata={case1Metadata} />
      <Composition id="Ep01Full" component={Case1Episode} fps={30} width={1920} height={1080} durationInFrames={300} defaultProps={{ ep: 'ep01-full', gap: 0.1 }} calculateMetadata={case1Metadata} />
      <Composition id="Ep01Mascot15" component={EfisheryC1} fps={30} width={1920} height={1080} durationInFrames={450} defaultProps={{ mascot: true }} />
      <Composition id="Ep01C1" component={EfisheryC1} fps={30} width={1920} height={1080} durationInFrames={300} calculateMetadata={efC1Metadata} />
      <Composition id="Ep01" component={Episode} fps={30} width={1920} height={1080} durationInFrames={300} defaultProps={{ ep: 'ep01-efishery', music: ['ep01-efishery/music1.mp3', 'ep01-efishery/music2.mp3'] }} calculateMetadata={episodeMetadata} />
      <Still id="WatchmanSheet" component={WatchmanSheet} width={1920} height={1080} />
      <Still id="BannerLateShift" component={LateShiftBanner} width={BANNER.width} height={BANNER.height} />
      <Still id="BannerPaperTigers" component={PaperTigersBanner} width={BANNER.width} height={BANNER.height} />
      <Still id="ThumbHorror" component={HorrorThumb} width={THUMB.width} height={THUMB.height} />
      <Still id="ThumbHorrorB" component={HorrorThumbB} width={THUMB.width} height={THUMB.height} />
      <Still id="ThumbEp02" component={HorrorThumb} width={THUMB.width} height={THUMB.height} defaultProps={{ img: 'thumbs/train41.png', lead: 'I drive the', big: ['last', 'train'], left: 200 }} />
      <Still id="ThumbEp02B" component={HorrorThumb} width={THUMB.width} height={THUMB.height} defaultProps={{ img: 'thumbs/train42.png', lead: 'I drive the', big: ['last', 'train'], left: 200 }} />
      <Still id="ThumbFraudCountry" component={CountryFraudThumb} width={THUMB.width} height={THUMB.height} />
      <Still id="ThumbFraud" component={FraudThumb} width={THUMB.width} height={THUMB.height} />
      <Still id="ThumbAi" component={AiThumb} width={THUMB.width} height={THUMB.height} />
      <Composition id="Explainer" component={Explainer} {...EXPLAINER} />
      <Composition id="Crossing" component={Crossing} {...CROSSING} />
      <Composition id="Test3D" component={Test3DScene} {...TEST_3D} />
      <Composition id="Test25D" component={Test25D} {...TEST_25D} />
      <Composition id="DemoBorder" component={DemoBorder} {...DEMO_BORDER} />
    </>
  );
}
