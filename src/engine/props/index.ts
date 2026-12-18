// PATH: code/src/engine/props/index.ts   (REPLACES the file - part 12c of the Longyearbyen set)
// ENGINE props: unified reusable 2D carried props + 3D world props API. ARCTIC v1: + Arctic 3D props, their renderer and held 2D props.
export * from './types';
export {getProp2DCard, carrySwing, type Prop2DCard} from './props2d';
export {CarriedPropsLayer} from './CarriedProps';
export {
  Prop3DRenderer,
  StandaloneCartProp,
  FoldingChair3D,
  CratesStack3D,
  CashStack3D,
  SignEasel3D,
  Calendar3D,
  Stroller3D,
  Register3D,
} from './props3d';
export {TownSign3D, WarningSign3D, ClosedGate3D, PropPlane3D, Stretcher3D, IceBlock3D} from './props3dArctic';
export {PoliceCar3D, Virus3D, PolarBear3D, ArcticProp3DRenderer} from './props3dArctic2';
export {ArcticHeldLayer, setHeldTint} from './heldArctic';

