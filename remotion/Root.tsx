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
import { History, historyMetadata } from './History';
import { TikTokFull, TIKTOK_FULL } from './TikTokFull';
import { VMed, VMedThumb, VMED_THUMB, VMED_THUMB_V, vmedMetadata } from './VMed';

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
      <Still id="ThumbEp02" component={HorrorThumb} width={THUMB.width} height={THUMB.height} defaultProps={{ img: 'thumbs/train41.png', lead: "DON'T", big: ['OPEN'], hook: ['CAR <7>'], left: 200 }} />
      <Still id="ThumbEp02B" component={HorrorThumb} width={THUMB.width} height={THUMB.height} defaultProps={{ img: 'thumbs/train42.png', lead: 'HE WAS', big: ['ALREADY'], hook: ['DEAD'], left: 200 }} />
      <Still id="ThumbFraudCountry" component={CountryFraudThumb} width={THUMB.width} height={THUMB.height} />
      <Still id="ThumbFraud" component={FraudThumb} width={THUMB.width} height={THUMB.height} />
      <Still id="ThumbAi" component={AiThumb} width={THUMB.width} height={THUMB.height} />
      <Composition id="TikTokFull" component={TikTokFull} {...TIKTOK_FULL} />
      <Composition id="Explainer" component={Explainer} {...EXPLAINER} />
      <Composition id="Crossing" component={Crossing} {...CROSSING} />
      <Composition id="Test3D" component={Test3DScene} {...TEST_3D} />
      <Composition id="Test25D" component={Test25D} {...TEST_25D} />
      <Composition id="DemoBorder" component={DemoBorder} {...DEMO_BORDER} />
      <Composition id="Ep03Japan" component={History} fps={30} width={1920} height={1080} durationInFrames={300} defaultProps={{ ep: 'ep03-japan' }} calculateMetadata={historyMetadata} />
      <Composition id="Ep04Korea" component={History} fps={30} width={1920} height={1080} durationInFrames={300} defaultProps={{ ep: 'ep04-korea' }} calculateMetadata={historyMetadata} />
      <Composition id="Ep04Demo" component={History} fps={30} width={1920} height={1080} durationInFrames={300} defaultProps={{ ep: 'ep04-demo' }} calculateMetadata={historyMetadata} />
      <Composition id="VMed01" component={VMed} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={{ ep: 'vmed01-nang' }} calculateMetadata={vmedMetadata} />
      <Still id="ThumbVMed01" component={VMedThumb} {...VMED_THUMB} defaultProps={{ ep: 'vmed01-nang', img: 'face', kicker: 'NỬA MẶT GIÀ HƠN', lines: ['Tấm kính', 'không chặn', 'nếp nhăn'], pose: 'cry' }} />
      <Still id="ThumbVMed01V" component={VMedThumb} {...VMED_THUMB_V} defaultProps={{ ep: 'vmed01-nang', img: 'face', kicker: 'NỬA MẶT GIÀ HƠN', lines: ['Tấm kính', 'không chặn', 'nếp nhăn'], pose: 'cry', v: true }} />
      <Composition id="VMed02" component={VMed} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={{ ep: 'vmed02-ultherapy' }} calculateMetadata={vmedMetadata} />
      <Still id="ThumbVMed02" component={VMedThumb} {...VMED_THUMB} defaultProps={{ ep: 'vmed02-ultherapy', img: 'jawline', kicker: 'SAU TUỔI 30', lines: ['Mặt bạn', 'đang trượt', 'xuống'], pose: 'skeptical' }} />
      <Still id="ThumbVMed02V" component={VMedThumb} {...VMED_THUMB_V} defaultProps={{ ep: 'vmed02-ultherapy', img: 'jawline', kicker: 'SAU TUỔI 30', lines: ['Mặt bạn', 'đang trượt', 'xuống'], pose: 'skeptical', v: true }} />
      <Composition id="VMed03" component={VMed} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={{ ep: 'vmed03-tra-sua' }} calculateMetadata={vmedMetadata} />
      <Still id="ThumbVMed03" component={VMedThumb} {...VMED_THUMB} defaultProps={{ ep: 'vmed03-tra-sua', img: 'bobahand', kicker: 'MỖI NGÀY MỘT LY', lines: ['Trà sữa', 'làm gì với', 'mặt bạn?'], pose: 'cry' }} />
      <Still id="ThumbVMed03V" component={VMedThumb} {...VMED_THUMB_V} defaultProps={{ ep: 'vmed03-tra-sua', img: 'bobahand', kicker: 'MỖI NGÀY MỘT LY', lines: ['Trà sữa', 'làm gì với', 'mặt bạn?'], pose: 'cry', v: true }} />
      <Composition id="VMed04" component={VMed} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={{ ep: 'vmed04-dien-thoai' }} calculateMetadata={vmedMetadata} />
      <Still id="ThumbVMed04" component={VMedThumb} {...VMED_THUMB} defaultProps={{ ep: 'vmed04-dien-thoai', img: 'bedphone', kicker: 'KHÔNG PHẢI ÁNH SÁNG XANH', lines: ['Mà là', 'giấc ngủ', 'của bạn'], pose: 'skeptical' }} />
      <Still id="ThumbVMed04V" component={VMedThumb} {...VMED_THUMB_V} defaultProps={{ ep: 'vmed04-dien-thoai', img: 'bedphone', kicker: 'KHÔNG PHẢI ÁNH SÁNG XANH', lines: ['Mà là', 'giấc ngủ', 'của bạn'], pose: 'skeptical', v: true }} />
      <Composition id="VMed05" component={VMed} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={{ ep: 'vmed05-quan-he' }} calculateMetadata={vmedMetadata} />
      <Still id="ThumbVMed05" component={VMedThumb} {...VMED_THUMB} defaultProps={{ ep: 'vmed05-quan-he', img: 'sleepwell', kicker: 'KHÔNG PHẢI HORMONE TÌNH YÊU', lines: ['Da mất', 'ba thứ', 'đo được'], pose: 'skeptical' }} />
      <Still id="ThumbVMed05V" component={VMedThumb} {...VMED_THUMB_V} defaultProps={{ ep: 'vmed05-quan-he', img: 'sleepwell', kicker: 'KHÔNG PHẢI HORMONE TÌNH YÊU', lines: ['Da mất', 'ba thứ', 'đo được'], pose: 'skeptical', v: true }} />
      <Composition id="VMed06" component={VMed} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={{ ep: 'vmed06-kem-tron' }} calculateMetadata={vmedMetadata} />
      <Still id="ThumbVMed06" component={VMedThumb} {...VMED_THUMB} defaultProps={{ ep: 'vmed06-kem-tron', img: 'jarmix', kicker: 'HŨ KEM KHÔNG NHÃN', lines: ['Hai chất', 'không ai ghi', 'lên nhãn'], pose: 'skeptical' }} />
      <Still id="ThumbVMed06V" component={VMedThumb} {...VMED_THUMB_V} defaultProps={{ ep: 'vmed06-kem-tron', img: 'jarmix', kicker: 'HŨ KEM KHÔNG NHÃN', lines: ['Hai chất', 'không ai ghi', 'lên nhãn'], pose: 'skeptical', v: true }} />
      <Composition id="Ep03Demo" component={History} fps={30} width={1920} height={1080} durationInFrames={300} defaultProps={{ ep: 'ep03-demo' }} calculateMetadata={historyMetadata} />
    </>
  );
}
