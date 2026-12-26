declare module "lunar-javascript" {
  export class Solar {
    static fromYmd(year: number, month: number, day: number): Solar
    getLunar(): Lunar
    getYear(): number
    getMonth(): number
    getDay(): number
    toYmd(): string
  }

  export class Lunar {
    static fromYmd(year: number, month: number, day: number): Lunar
    getSolar(): Solar
    getYear(): number
    getMonth(): number
    getDay(): number
    toString(): string
  }

  export class LunarMonth {
    static fromYm(year: number, month: number): LunarMonth | null
    getDayCount(): number
  }
}
