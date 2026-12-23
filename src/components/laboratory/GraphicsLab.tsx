"use client";
import dynamic from "next/dynamic";
export const GraphicsLab = dynamic(() => import("./graphics/DemoRunner"), { ssr: false, loading: () => <div className="grid h-96 place-items-center text-mute" role="status">Loading the demonstration</div> });
