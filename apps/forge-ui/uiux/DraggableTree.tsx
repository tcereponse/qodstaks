import React from 'react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ComponentNode } from '../types/ui-project';

interface DraggableTreeProps {
  nodes: ComponentNode[];
  selectedPath: string[];
  onSelect: (node: ComponentNode, path: string[]) => void;
  onMove: (from: string[], to: string[]) => void;
  path?: string[];
}

function DraggableTreeItem({ node, path, selectedPath, onSelect, children }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: path.join('-') });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    background: isDragging ? '#e6f0ff' : selectedPath.join('-') === path.join('-') ? '#f0f6ff' : undefined,
    border: isDragging ? '2px solid #0070f3' : '1px dashed #bbb',
    margin: 8,
    padding: 8,
    cursor: 'grab',
  };
  return (
    <li ref={setNodeRef} style={style} {...attributes} {...listeners} onClick={e => { e.stopPropagation(); onSelect(node, path); }}>
      <strong>{node.type}</strong>
      {node.props.text && <span style={{ marginLeft: 8 }}>{node.props.text}</span>}
      {children}
    </li>
  );
}

export function DraggableTree({ nodes, selectedPath, onSelect, onMove, path = [] }: DraggableTreeProps) {
  const sensors = useSensors(useSensor(PointerSensor));
  // Pour la démo, drag & drop de niveau 1 (rootNodes)
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={event => {
        const { active, over } = event;
        if (active && over && active.id !== over.id) {
          onMove(
            [...path, active.id.split('-').pop()!],
            [...path, over.id.split('-').pop()!]
          );
        }
      }}
    >
      <SortableContext items={nodes.map((n, i) => [...path, n.id].join('-'))} strategy={verticalListSortingStrategy}>
        <ul style={{ listStyle: 'none', paddingLeft: 16 }}>
          {nodes.map((node, idx) => (
            <DraggableTreeItem
              key={node.id}
              node={node}
              path={[...path, node.id]}
              selectedPath={selectedPath}
              onSelect={onSelect}
            >
              {node.children && node.children.length > 0 && (
                <DraggableTree
                  nodes={node.children}
                  selectedPath={selectedPath}
                  onSelect={onSelect}
                  onMove={onMove}
                  path={[...path, node.id]}
                />
              )}
            </DraggableTreeItem>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
