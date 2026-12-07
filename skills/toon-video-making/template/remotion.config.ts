import { Config } from "@remotion/cli/config";
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(88);
Config.setConcurrency(1);
Config.setChromiumOpenGlRenderer("angle");
Config.setPixelFormat("yuv420p");
