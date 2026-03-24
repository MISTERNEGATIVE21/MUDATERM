"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  TableCell,
  TableRow,
} from "@/components/ui/table";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  Folder,
  File,
  Eye,
  Download,
  Copy,
  Scissors,
  Edit,
  Trash2,
} from "lucide-react";

interface FileItem {
  name: string;
  type: "file" | "directory" | "symlink";
  size: number;
  modified: Date;
  permissions: string;
  owner: string;
  group: string;
}

interface DraggableFileRowProps {
  file: FileItem;
  isSelected: boolean;
  onSelect: (name: string, e: React.MouseEvent) => void;
  onDoubleClick: (file: FileItem) => void;
  formatSize: (size: number) => string;
  formatDate: (date: Date) => string;
}

export function DraggableFileRow({
  file,
  isSelected,
  onSelect,
  onDoubleClick,
  formatSize,
  formatDate,
}: DraggableFileRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: file.name });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger>
        <TableRow
          ref={setNodeRef}
          style={style}
          className={`border-border cursor-pointer ${
            isSelected
              ? "bg-[#094771]"
              : "hover:bg-muted"
          } ${isDragging ? "shadow-lg" : ""}`}
          onClick={(e) => onSelect(file.name, e)}
          onDoubleClick={() => onDoubleClick(file)}
          {...attributes}
          {...listeners}
        >
          <TableCell className="px-3 py-2">
            <input
              type="checkbox"
              className="rounded border-border bg-background"
              checked={isSelected}
              onChange={() => {}}
            />
          </TableCell>
          <TableCell className="flex items-center gap-3">
            {file.type === "directory" ? (
              <Folder className="h-4 w-4 text-yellow-500" />
            ) : (
              <File className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="truncate font-['--font-inter']">{file.name}</span>
          </TableCell>
          <TableCell className="text-muted-foreground text-sm font-['--font-inter'] w-24">
            {file.type === "directory" ? "-" : formatSize(file.size)}
          </TableCell>
          <TableCell className="text-muted-foreground text-sm font-['--font-inter'] w-28">
            {formatDate(file.modified)}
          </TableCell>
          <TableCell className="text-muted-foreground text-sm font-['--font-mono'] w-20">
            {file.permissions}
          </TableCell>
          <TableCell className="text-muted-foreground text-sm font-['--font-inter'] w-20">
            {file.owner}
          </TableCell>
        </TableRow>
      </ContextMenuTrigger>
      <ContextMenuContent className="bg-popover border-border">
        <ContextMenuItem>
          <Eye className="h-4 w-4 mr-2" />
          View/Edit
        </ContextMenuItem>
        <ContextMenuItem>
          <Download className="h-4 w-4 mr-2" />
          Download
        </ContextMenuItem>
        <ContextMenuItem>
          <Copy className="h-4 w-4 mr-2" />
          Copy
        </ContextMenuItem>
        <ContextMenuItem>
          <Scissors className="h-4 w-4 mr-2" />
          Cut
        </ContextMenuItem>
        <ContextMenuItem>
          <Edit className="h-4 w-4 mr-2" />
          Rename
        </ContextMenuItem>
        <ContextMenuItem className="text-red-400">
          <Trash2 className="h-4 w-4 mr-2" />
          Delete
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
