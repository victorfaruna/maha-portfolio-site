export type PageSaveState = { error?: string; saved?: boolean };

export type PageContentField = { label: string; kind?: 'area' | 'image' | 'link'; optional?: boolean; hint?: string };
