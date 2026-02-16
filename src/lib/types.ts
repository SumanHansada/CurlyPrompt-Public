export type VariableType = "text" | "textarea" | "select" | "number" | "boolean";

export interface VariableConfig {
  key: string; // Derived from `{{key}}` in the template
  label: string;
  type: VariableType;
  required: boolean;
  defaultValue?: string | number | boolean;
  options?: string[];
  description?: string;
}

export type TemplateSource = "local" | "remote";

/** Global tag registry entry. */
export interface TagRecord {
  id: string;
  name: string;
  createdAt: string;
}

export interface Template {
  id: string;
  remoteId?: string;
  source: TemplateSource;
  name: string;
  description?: string;
  template: string; // Raw template text with `{{variable}}` placeholders
  variables: VariableConfig[];
  tagIds: string[];
  category?: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateVersion {
  id: string;
  templateId: string;
  name: string;
  template: string;
  variables: VariableConfig[];
  tagIds: string[];
  savedAt: string;
}

export interface TemplateStore {
  templates: Template[];
  tags?: TagRecord[];
  versions?: Record<string, TemplateVersion[]>;
}

/** Community template from the marketplace (published by other users). */
export interface CommunityTemplate {
  id: string;
  name: string;
  template: string;
  tags: string[];
  authorHandle: string;
  authorAvatar?: string;
  upvotes: number;
  publishedAt: string;
}
