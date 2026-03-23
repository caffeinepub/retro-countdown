import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Countdown {
    targetTime: Time;
    eventLabel: string;
}
export type Time = bigint;
export interface backendInterface {
    getCountdown(): Promise<Countdown | null>;
    setCountdown(targetTime: Time, eventLabel: string): Promise<void>;
    clearCountdown(): Promise<void>;
}
