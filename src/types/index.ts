export interface I18n {
  nav: Record<string, string>;
  hero: Record<string, string>;
  room: Record<string, string>;
  about: Record<string, string>;
  skills: Record<string, string>;
  /** Optional so a locale that predates this section cannot crash the page. */
  setup?: Record<string, string>;
  projects: Record<string, string>;
  philosophy: Record<string, string>;
  contact: Record<string, string>;
  footer: Record<string, string>;
  /** 404 page labels. Optional so an older locale file cannot crash the page. */
  notFound?: Record<string, string>;
  /** Infrastructure page labels. Optional since keys may be sparse across locales. */
  infrastructure?: I18nInfrastructure;
}

/**
 * Infrastructure page UI labels.
 * The index signature keeps dynamic lookups (stack / roadmap / diagram keys)
 * type-safe; the documented keys below are the stable, always-present ones.
 */
export interface I18nInfrastructure {
  [key: string]: string | undefined;
  title?: string;
  designPhilosophy?: string;
  hypervisor?: string;
  nodes?: string;
  networkDesign?: string;
  securityModel?: string;
  technologyStack?: string;
  learningOutcomes?: string;
}

export type Language = "ja" | "en";

export type ProfileStatSource = "pveNodes" | "runningGuests" | "credentials";

export interface ProfileStat {
  /** Literal value. Used as-is, and as the fallback while derived data loads. */
  value?: string;
  /** When set, the value is derived at runtime instead of being maintained by hand. */
  derive?: ProfileStatSource;
  label: string;
  label_ja?: string;
}

export interface Profile {
  name: string;
  fullName: string;
  avatar: string;
  bio: string;
  location: string;
  location_en?: string;
  github: string;
  school: string;
  school_en?: string;
  credentials?: string[];
  credentials_en?: string[];
  stats?: ProfileStat[];
  socials: {
    github: string;
    twitter: string;
    discord: string;
  };
}

export interface Skill {
  category: string;
  items: string[];
  /** Same order as items. Only where an item is written in Japanese. */
  items_en?: string[];
}

export interface Principle {
  title: string;
  title_ja?: string;
  description: string;
  description_ja?: string;
}

export interface FeaturedProject {
  id: string;
  title: string;
  title_ja?: string;
  tagline: string;
  tagline_ja?: string;
  background: string;
  background_ja?: string;
  points: string[];
  points_ja?: string[];
  tech: string[];
  link?: string;
  link_internal?: boolean;
  /** A place to actually use the thing, when one is published. */
  demo?: string;
  demo_label?: string;
  demo_label_ja?: string;
  link_label?: string;
  link_label_ja?: string;
}

export interface GitHubRepo {
  name: string;
  description: string;
  url: string;
  language: string;
  stars: number;
  updated: string;
  pinned: boolean;
}

/** One footer "fortune": a short, true homelab anecdote. */
export interface Fortune {
  ja: string;
  en: string;
}

export interface FortuneData {
  fortunes: Fortune[];
}

export interface SetupGroup {
  label: string;
  label_en?: string;
  items: string[];
  /** Same order as items. Only where an item is written in Japanese. */
  items_en?: string[];
}

export interface SetupData {
  setup: { groups: SetupGroup[] };
}

/* ── Home page room ────────────────────────────────────────────────── */

/** x, y, width and height in the pixels of the 480x256 drawing. */
export type RoomBox = [number, number, number, number];

export interface RoomItem {
  name: string;
  name_en?: string;
  text?: string;
  text_en?: string;
  link?: string;
}

/** Something to press in the room: a cluster node, or a thing with a list of items. */
export interface RoomObject {
  id: string;
  box: RoomBox;
  label: string;
  label_en?: string;
  /** Node id in infrastructure.json; its guests become the lights and the list. */
  node?: string;
  lead?: string;
  lead_en?: string;
  items?: RoomItem[];
}

export interface RoomData {
  lamp: RoomBox;
  cat: RoomBox;
  objects: RoomObject[];
}

/* ── Infrastructure page ───────────────────────────────────────────── */

export type InfraWorkloadKind = "lxc" | "qemu" | "baremetal";

export type InfraWorkloadStatus = "running" | "stopped";

/** Diagram accent for a workload row. */
export type InfraWorkloadVariant = "core" | "cf" | "warn";

interface InfraWorkloadBase {
  name: string;
  status: InfraWorkloadStatus;
  /** Semantic icon name, resolved by src/utils/infraIcons.ts. */
  icon: string;
  variant?: InfraWorkloadVariant;
  /** Short caption shown inside the architecture diagram. */
  caption: string;
  /** Absent on prerendered Japanese pages, like every other `*_en` field. */
  caption_en?: string;
  os?: string;
  purpose?: string;
  purpose_en?: string;
  details?: string[];
  details_en?: string[];
  cores?: number;
  memMiB?: number;
  diskGiB?: number;
}

/** A Proxmox guest: always has a vmid, and is drawn in the cluster diagram. */
export interface InfraGuestWorkload extends InfraWorkloadBase {
  kind: "lxc" | "qemu";
  vmid: number;
}

/** A service running directly on bare metal: no vmid, never drawn in the cluster diagram. */
export interface InfraBareMetalWorkload extends InfraWorkloadBase {
  kind: "baremetal";
  vmid?: undefined;
}

export type InfraWorkload = InfraGuestWorkload | InfraBareMetalWorkload;

export interface InfraHardware {
  /** Chassis or model name. Empty when the machine has no meaningful model name. */
  model: string;
  cpu: string;
  /** Logical cores as reported by Proxmox. */
  cores: number;
  memGiB: number;
  storage: string[];
}

/** Physical kit between the line and the cluster: HGW, APs, the VPN router. */
export interface InfraEdgeDevice {
  icon: string;
  name: string;
  name_en?: string;
  role: string;
  role_en?: string;
  note: string;
  note_en?: string;
}

export interface InfraNode {
  id: string;
  /** pve nodes form the cluster; baremetal runs outside it. */
  kind: "pve" | "baremetal";
  name: string;
  name_en?: string;
  hardware: InfraHardware;
  role: string;
  role_en?: string;
  purpose: string;
  purpose_en?: string;
  workloads: InfraWorkload[];
}

/** The part of the inventory the room and the stats need. */
export interface ClusterSummary {
  infrastructure: {
    nodes: (Pick<InfraNode, "id" | "kind" | "role" | "role_en"> & {
      workloads: Pick<
        InfraWorkload,
        "kind" | "vmid" | "name" | "status" | "caption" | "caption_en"
      >[];
    })[];
  };
}

export interface InfraRoadmapPhase {
  status: string;
  status_en?: string;
  components: string[];
  components_en?: string[];
}

export interface InfraTechnologyStack {
  virtualization: string[];
  networking: string[];
  storage: string[];
  security: string[];
  applications: string[];
}

export interface InfraOperationalPractice {
  topic: string;
  topic_en?: string;
  text: string;
  text_en?: string;
}

export interface InfraOperations {
  monitoring: {
    tool: string;
    server: string;
    server_en?: string;
    coverage: string;
    coverage_en?: string;
    alerting: string;
    alerting_en?: string;
  };
  access_management: {
    internal: string;
    internal_en?: string;
    remote_desktop: string;
    remote_desktop_en?: string;
    authentication: string;
    authentication_en?: string;
  };
  reliability: {
    uptime_target: string;
    uptime_target_en?: string;
    restart_policy: string;
    restart_policy_en?: string;
    backup: string;
    backup_en?: string;
  };
}

export interface InfraDiagramLegendRow {
  /** Glyph shown at the start of the row; resolved by the icon font. */
  icon: string;
  text: string;
  text_en?: string;
}

export interface InfrastructureData {
  infrastructure: {
    title: string;
    title_en?: string;
    subtitle: string;
    subtitle_en?: string;
    overview: string;
    overview_en?: string;
    design_philosophy: string[];
    design_philosophy_en?: string[];
    hypervisor: {
      platform: string;
      purpose: string;
      purpose_en?: string;
      key_features: string[];
      key_features_en?: string[];
    };
    nodes: InfraNode[];
    network_design: {
      topology: string;
      topology_en?: string;
      security: string[];
      security_en?: string[];
      dns: string;
      dns_en?: string;
      edge_devices?: InfraEdgeDevice[];
    };
    security_model: {
      ssh: {
        root_login: string;
        password_auth: string;
        access_method: string;
      };
      backup_strategy: string[];
      backup_strategy_en?: string[];
      authentication: {
        proxmox: string;
        linux_vms: string;
      };
      philosophy?: string;
      philosophy_en?: string;
    };
    technology_stack: InfraTechnologyStack;
    /** Notes restating the architecture, kept beside the data they describe. */
    architecture_notes: string[];
    architecture_notes_en?: string[];
    diagram?: { legend: InfraDiagramLegendRow[] };
    learning_outcomes: string[];
    learning_outcomes_en?: string[];
    /** How the lab is run day to day, one topic per entry. */
    operational_practices?: InfraOperationalPractice[];
    operations: InfraOperations;
    future_roadmap: {
      phase_1_current: InfraRoadmapPhase;
      phase_2_planned: InfraRoadmapPhase;
      phase_3_future: InfraRoadmapPhase;
      phase_4_longterm: InfraRoadmapPhase;
    };
  };
}
