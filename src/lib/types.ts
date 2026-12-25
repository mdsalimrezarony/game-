import type { GoodsKind, Load, Stacking } from "./physics";
import type { RideResult } from "./game/sim";

export type Role = "rider" | "keeper";
export interface Bi { en: string; bn: string }
export interface User { id: string; name: Bi; role: Role; skill: "new" | "sure"; maxMinutes: number | null; own?: boolean; createdAt: string }
/** requested -> approved | rejected | cancelled; approved -> riding | cancelled; riding -> delivered | failed; failed -> riding | cancelled */
export type TripStatus = "requested" | "approved" | "rejected" | "riding" | "delivered" | "failed" | "cancelled";
export const NEXT: Record<TripStatus, TripStatus[]> = {
  requested: ["approved", "rejected", "cancelled"], approved: ["riding", "cancelled"], rejected: ["requested"], riding: ["delivered", "failed"], delivered: [], failed: ["riding", "cancelled"], cancelled: ["requested"],
};
export type Engine = "live" | "rules";
export interface Fields {
  goods: GoodsKind | "none" | null; qty: number | null; from: number | null; to: number | null; minutes: number | null;
  skill: "new" | "sure" | null; pace: "careful" | "quick" | null; person: string | null; unsupported: string[];
}
export interface Factor { en: string; bn: string; score: number; weight: number }
export interface Option { id: string; from: number; to: number; load: Load; help: boolean; trips: number; seconds: number; safeKmh: number; tightR: number; points: number; score: number; factors: Factor[]; kb: string[]; memory: Bi | null }
export interface Flag { level: "block" | "warn" | "info"; code: string; en: string; bn: string }
export interface Recommendation { fields: Fields; missing: Bi[]; options: Option[]; flags: Flag[]; confidence: "high" | "medium" | "not_sure"; engine: Engine; explain: Bi | null; kb: string[] }
export interface Approval { by: string; at: string; decision: "approved" | "rejected" | "edited"; why: string }
export interface Trip { id: string; riderId: string; text: string; rec: Recommendation; chosen: string; status: TripStatus; slot: string; approvals: Approval[]; runIds: string[]; createdAt: string; updatedAt: string }
export interface Run extends RideResult { id: string; riderId: string; tripId: string | null; at: string }
export interface Notice { id: string; to: Role; userId?: string; tripId: string | null; en: string; bn: string; at: string; read: boolean }
export interface AuditEvent { id: string; at: string; who: string; role: Role | "system"; action: string; target: string; why: string; before: string; after: string }
export interface Message { id: string; tripId: string; text: string; status: "draft" | "sent" | "discarded"; engine: Engine; at: string }
export interface Prefs { on: boolean; stacking: Stacking | null; help: boolean | null; maxMinutes: number | null; goods: GoodsKind | null; learned: { stacking: Record<Stacking, number>; help: { yes: number; no: number } } }
export interface Knowledge { id: string; kind: "stop" | "road" | "goods" | "rule" | "custom" | "season"; title: Bi; body: Bi; basis: "Challenge brief" | "Design value" | "Assumption" | "Source"; url?: string; words: string[] }
export interface Line { id: string; text: string; meaning: string; status: "waiting" | "checked" | "hidden" }
export interface State {
  v: 1; seq: number; role: Role; riderId: string; keeperId: string; live: boolean; users: User[]; trips: Trip[]; runs: Run[]; notices: Notice[]; audit: AuditEvent[]; messages: Message[]; prefs: Record<string, Prefs>; lines: Line[];
}
