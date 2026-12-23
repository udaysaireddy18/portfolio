import type { ProjectStatus } from "@/types/content";

export function statusClass(status: ProjectStatus): string {
  switch (status) {
    case "Completed":
      return "is-completed";
    case "In Development":
      return "is-dev";
    case "Prototype":
      return "is-proto";
    default:
      return "is-concept";
  }
}
