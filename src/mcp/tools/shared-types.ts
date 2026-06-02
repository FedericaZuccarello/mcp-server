export type TextContent = {
  type: "text";
  text: string;
};

export type AudioContent = {
  type: "audio";
  data: string;
  mimeType: string;
};

export type ToolSuccess = {
  content: Array<TextContent | AudioContent>;
};

export type ToolFailure = {
  isError: true;
  content: TextContent[];
};

