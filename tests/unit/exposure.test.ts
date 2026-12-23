import { expect, it } from "vitest";
import { advice, blur, depthOfField, stops } from "@/lib/graphics/exposure";
it("one stop is one stop, whichever control moves", () => { const b = { aperture: 4, shutter: 1 / 60, iso: 400 }; expect(stops({ ...b, iso: 800 }) - stops(b)).toBeCloseTo(1); expect(stops({ ...b, shutter: 1 / 30 }) - stops(b)).toBeCloseTo(1); expect(stops({ ...b, aperture: 4 * Math.SQRT2 }) - stops(b)).toBeCloseTo(-1); });
it("follows the sunny 16 rule", () => expect(Math.abs(stops({ aperture: 16, shutter: 1 / 100, iso: 100 }, 15))).toBeLessThan(0.5));
it("matches published depth of field for 50 mm at f/2.8, 3 m", () => { const d = depthOfField({ aperture: 2.8, focus: 3, focal: 50 }); expect(d.near).toBeCloseTo(2.73, 1); expect(d.far).toBeCloseTo(3.33, 1); expect(depthOfField({ aperture: 16, focus: 10, focal: 24 }).far).toBe(Infinity); });
it("blurs nothing at the focus distance and more with a wide aperture", () => { expect(blur({ aperture: 2, focus: 3, focal: 50 }, 3)).toBe(0); expect(blur({ aperture: 1.4, focus: 3, focal: 50 }, 40)).toBeGreaterThan(blur({ aperture: 8, focus: 3, focal: 50 }, 40)); });
it("reports a subject that is out of focus", () => expect(advice({ aperture: 1.4, shutter: 1 / 125, iso: 400, wb: 4300, focus: 12, focal: 85 }).join()).toMatch(/out of focus/));
