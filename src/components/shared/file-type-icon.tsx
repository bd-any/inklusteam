import {
  FileArchive,
  FileAudio,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Package,
} from "lucide-react";

import type { MaterialType } from "@/types";

export function FileTypeIcon({
  type,
  className,
}: {
  type: MaterialType;
  className?: string;
}) {
  const iconProps = { className };

  switch (type) {
    case "image":
      return <FileImage {...iconProps} />;
    case "video":
      return <FileVideo {...iconProps} />;
    case "audio":
      return <FileAudio {...iconProps} />;
    case "archive":
      return <FileArchive {...iconProps} />;
    case "h5p":
    case "scorm":
      return <Package {...iconProps} />;
    case "doc":
      return <FileSpreadsheet {...iconProps} />;
    case "pdf":
    default:
      return <FileText {...iconProps} />;
  }
}
