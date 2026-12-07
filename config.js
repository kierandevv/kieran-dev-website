/**
 * ============================================================
 *  kieran-dev.com — Easy Site Configuration
 * ============================================================
 *  Edit the text, links, and projects below to update your
 *  entire portfolio without touching any HTML or CSS!
 */

window.SITE_CONFIG = {
  profile: {
    name: "Kieran",
    domain: "kieran-dev.com",
    status: "Online — Building new things",
    avatar: "assets/avatar.jpg",
    bio: [
      "{greeting}! I'm Kieran, a developer who loves to create pretty much about anything I'm currently interested in! This is my corner of the internet where I build projects and share them."
    ],
    interests: ["AI", "video games", "reverse engineering", "software"]
  },

  /**
   * Projects List
   * Copy and paste any project block below to add more!
   * Available accent themes: "aqua" | "emerald" | "cobalt" | "teal"
   * Available icons: "gamepad" | "music" | "globe" | "code" | "spark" | "terminal"
   */
  projects: [
    {
      title: "Vacation Recomp",
      description:
        "A static recompilation of the Nintendo Switch release of Go Vacation to native Windows x86-64.",
      tags: ["Static Recompilation", "Windows x86-64", "Nintendo Switch"],
      githubUrl: "https://github.com/kierandevv/VacationRecomp",
      privateRepo: true,
      releasesUrl: "",
      liveUrl: "",
      accent: "aqua",
      icon: "gamepad"
    },
    {
      title: "VistaVibe",
      description:
        "An open-source, Frutiger Aero themed local PC music player built with Rust and Tauri v2, featuring real-time FFT visualizers, a 10-band equalizer, synced lyrics, and internet radio.",
      tags: ["Rust", "Tauri v2", "TypeScript", "Music Player"],
      githubUrl: "https://github.com/kierandevv/VistaVibe",
      releasesUrl: "https://github.com/kierandevv/VistaVibe/releases",
      liveUrl: "",
      accent: "emerald",
      icon: "music"
    },
    {
      title: "Coming Soon",
      description:
        "Another upcoming project slot reserved for future builds and experiments.",
      tags: ["In Development"],
      comingSoon: true,
      accent: "cobalt",
      icon: "terminal"
    },
    {
      title: "Coming Soon",
      description:
        "More projects on the way — stay tuned!",
      tags: ["In Development"],
      comingSoon: true,
      accent: "teal",
      icon: "globe"
    }
  ],

  /**
   * Contact & Social Links
   */
  contact: {
    heading: "Find Me Online",
    subtitle: "Want to chat about a project, collaborate, or just say hi? Reach out below.",
    github: {
      label: "GitHub",
      handle: "@kierandevv",
      url: "https://github.com/kierandevv"
    },
    youtube: {
      label: "YouTube",
      handle: "@kieran-dev",
      url: "https://www.youtube.com/@kieran-dev"
    },
    discord: {
      label: "Discord",
      handle: "kierandev.",
      copyValue: "kierandev." // Text copied to clipboard when clicked
    }
  }
};
