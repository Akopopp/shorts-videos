// PATH: code/src/engine/props/types.ts   (REPLACES the file - v7)
// ENGINE props/types: shared deterministic prop specs for 2D held/under-arm props and 3D world props.
// ARCTIC v1: ArcticProp3DSpec (ArcticProp3DRenderer), ArcticHeldSpec (ArcticHeldLayer). v2: policeCar.door, closedGate.slam.
// v4: ArcticHeldSpec.hand 'both' (two-handed hold).
// v7: virus.sq (hop squash), propPlane.door / sq / shadow (CockpitPlane3D: gull-wing door, lift-off squash-stretch, no shadow airborne).
//     All new fields are optional - every older spec keeps working unchanged.
import type {V3} from '../core/clock';

export type Prop2DKind = 'foldingChair' | 'hammer' | 'cane' | 'cratesStack' | 'cashStack';
export type CarryAttach = 'handR' | 'handL' | 'underArmR' | 'underArmL';
export type CarryPropSpec = {
  kind: Prop2DKind; attach: CarryAttach; scale?: number; color?: string; accent?: string; count?: number;
  swingAmp?: number; swingPhase?: number; rot?: number; offset?: V3; frames?: [number, number];
};
export type CarriedAttachment = {personIndex?: number; who?: string; prop: CarryPropSpec};

export type StandaloneCartSpec = {kind: 'standaloneCart'; p: V3; ry?: number; scale?: number; wood?: number; wheels?: number; b1?: number; b2?: number; fill?: number; dust?: number; spin?: number; ribbon?: boolean; ribbonColor?: string};
export type FoldingChair3DSpec = {kind: 'foldingChair'; p: V3; ry?: number; scale?: number; color?: string; accent?: string; folded?: number};
export type CratesStack3DSpec = {kind: 'cratesStack'; p: V3; ry?: number; scale?: number; count?: number; color?: string; accent?: string};
export type CashStack3DSpec = {kind: 'cashStack'; p: V3; ry?: number; scale?: number; height?: number; color?: string; accent?: string};
export type SignEasel3DSpec = {kind: 'signEasel'; p: V3; ry?: number; scale?: number; text: string; subtext?: string; arrow?: 'left' | 'right' | 'none'; color?: string; accent?: string};
export type Calendar3DSpec = {kind: 'calendar'; p: V3; ry?: number; scale?: number; month: string; day: string; year?: string; color?: string; accent?: string};
export type Stroller3DSpec = {kind: 'stroller'; p: V3; ry?: number; scale?: number; color?: string; accent?: string; spin?: number};
export type Register3DSpec = {kind: 'register'; p: V3; ry?: number; scale?: number; color?: string; openDrawer?: number; popFrame?: number; amountText?: string};
export type Prop3DSpec = StandaloneCartSpec | FoldingChair3DSpec | CratesStack3DSpec | CashStack3DSpec | SignEasel3DSpec | Calendar3DSpec | Stroller3DSpec | Register3DSpec;

type Ry = number | 'cam';
export type PoliceCar3DSpec = {kind: 'policeCar'; p: V3; ry?: Ry; scale?: number; lights?: boolean; flash?: number; snow?: boolean; arrive?: {from: V3; f0: number; f1: number}; headlights?: boolean; door?: number};
export type IceBlock3DSpec = {kind: 'iceBlock'; p: V3; ry?: Ry; w?: number; h?: number; d?: number; grow: number; tip?: number; tipDir?: 1 | -1; puffF?: number};
export type Stretcher3DSpec = {kind: 'stretcher'; p: V3; ry?: Ry; scale?: number; spin?: number; blanket?: string};
export type PropPlane3DSpec = {kind: 'propPlane'; p: V3; ry?: Ry; scale?: number; spin?: number; color?: string; path?: {pts: V3[]; f0: number; f1: number};
  /** v7 (CockpitPlane3D only): gull-wing cargo door 0 = shut .. 1 = up under the wing */
  door?: number;
  /** v7: vertical squash-stretch of the whole plane (1 = none; < 1 crouch, > 1 stretch) */
  sq?: number;
  /** v7: cast shadows (default true; switch off once airborne - the plane's shadow on the terrain read as a stray dark plane) */
  shadow?: boolean};
export type Virus3DSpec = {kind: 'virus'; p: V3; ry?: Ry; scale?: number; pop?: number; boo?: number; color?: string;
  /** v7: hop squash (1 = none, < 1 squashed on landing, > 1 stretched in the air) */
  sq?: number};
export type PolarBear3DSpec = {kind: 'polarBear'; p: V3; ry?: Ry; scale?: number; stand?: number; walk?: number; roar?: number};
export type TownSign3DSpec = {kind: 'townSign'; p: V3; ry?: Ry; scale?: number; text?: string; sub?: string};
export type WarningSign3DSpec = {kind: 'warningSign'; p: V3; ry?: Ry; scale?: number; text?: string};
export type ClosedGate3DSpec = {kind: 'closedGate'; p: V3; ry?: Ry; scale?: number; swing?: number; text?: string; slam?: number};
export type ArcticProp3DSpec = PoliceCar3DSpec | IceBlock3DSpec | Stretcher3DSpec | PropPlane3DSpec | Virus3DSpec | PolarBear3DSpec | TownSign3DSpec | WarningSign3DSpec | ClosedGate3DSpec;

export type ArcticHeldKind = 'rifle' | 'magnifier' | 'shovel';
export type ArcticHeldSpec = {personIndex?: number; who?: string; kind: ArcticHeldKind; hand?: 'L' | 'R' | 'both'; scale?: number; rot?: number; offset?: [number, number]; frames?: [number, number]};

