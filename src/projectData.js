// All portfolio projects in one place (rendered by Projects.jsx). Title and description of each live in
// translations.js under projects.<id>; everything language-neutral is here.
//
// To add a project: add an entry below and a matching projects.<id> block
// (title + text) for both languages in translations.js.
//   featured:  shown as a large card at the top
//   imageFit:  "cover" for screenshots, "contain" for logos
//   links:     kind "gameplay" (video) or "code" (repository)

import spacedOut from "./assets/spacedout.png";
import demoShop from "./assets/flutter-demo-shop.gif";
import pythonLogo from "./assets/python-logo.png";
import questSystem from "./assets/questsystem.png";
import dungeonSwitch from "./assets/dungeon-switch.jpg";
import flutterDoing from "./assets/doing-512.png";
import sympli from "./assets/sympli.png";
// import desktopCompanion from "./assets/desktop-companion.png";

export const projects = [
  {
    id: "demoShop",
    featured: false,
    image: demoShop,
    tags: ["Flutter", "Dart", "REST API"],
    links: [
      { kind: "code", href: "https://github.com/adtreclove/flutter-demo-shop" },
    ],
  },
  {
    id: "sympli",
    featured: true,
    image: sympli,
    imageFit: "contain",
    tags: ["Flutter", "Dart", "REST API", "Supabase", "Web"],
    links: [{ kind: "code", href: "https://github.com/adtreclove/sympli" }],
  },
  {
    id: "multiplayer",
    image: spacedOut,
    tags: ["Unreal Engine", "Blueprints", "Networking"],
    links: [{ kind: "gameplay", href: "https://youtu.be/M5h6SHcGoTM" }],
  },
  {
    id: "motionDetector",
    image: pythonLogo,
    imageFit: "contain",
    tags: ["Python", "OpenCV", "Kivy"],
    links: [
      {
        kind: "code",
        href: "https://github.com/adtreclove/PythonMotionDetection",
      },
    ],
  },
  {
    id: "tododesktop",
    image: flutterDoing,
    imageFit: "contain",
    tags: ["Flutter", "Dart", "Desktop"],
    links: [
      {
        kind: "code",
        href: "https://github.com/adtreclove/flutter_doing",
      },
    ],
  },
  {
    id: "questSystem",
    image: questSystem,
    tags: ["Unreal Engine", "C++"],
    links: [
      {
        kind: "code",
        href: "https://github.com/adtreclove/unreal-quest-system",
      },
    ],
  },
  {
    id: "rpg",
    image: dungeonSwitch,
    tags: ["Unreal Engine", "Blueprints"],
    links: [
      { kind: "gameplay", href: "https://www.youtube.com/watch?v=7HvJW-lENZo" },
    ],
  },

  // Needs a projects.desktopCompanion block in translations.js before enabling:
  // {
  //   id: "desktopCompanion",
  //   image: desktopCompanion,
  //   tags: ["JavaScript", "Electron"],
  //   links: [{ kind: "code", href: "https://github.com/adtreclove/desktop-companion/tree/main" }],
  // },
];
