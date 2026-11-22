import { Composition } from 'remotion';
import { Crossing, CROSSING } from './Crossing';
import { Explainer, EXPLAINER } from './Explainer';
import { TEST_3D, Test3DScene } from './Test3DScene';
import { TEST_25D, Test25D } from './Test25D';
import { DEMO_BORDER, DemoBorder } from './DemoBorder';

export function RemotionRoot() {
  return (
    <>
      <Composition id="Explainer" component={Explainer} {...EXPLAINER} />
      <Composition id="Crossing" component={Crossing} {...CROSSING} />
      <Composition id="Test3D" component={Test3DScene} {...TEST_3D} />
      <Composition id="Test25D" component={Test25D} {...TEST_25D} />
      <Composition id="DemoBorder" component={DemoBorder} {...DEMO_BORDER} />
    </>
  );
}
