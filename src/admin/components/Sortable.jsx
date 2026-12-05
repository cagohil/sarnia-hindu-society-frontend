import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

/**
 * Drag-and-drop list. `renderItem(item, handle)` must place `handle` (the grip button)
 * somewhere in the item. Calls `onReorder(newItems)` after a drop.
 */
export function SortableList({ items, onReorder, renderItem, layout = "list", className }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const ids = items.map((item) => item._id);

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const next = arrayMove(items, ids.indexOf(active.id), ids.indexOf(over.id));
    onReorder(next);
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={ids} strategy={layout === "grid" ? rectSortingStrategy : verticalListSortingStrategy}>
        <div className={className ?? (layout === "grid" ? "adm-tiles" : "adm-list")}>
          {items.map((item) => (
            <SortableItem key={item._id} id={item._id} layout={layout}>
              {(handle) => renderItem(item, handle)}
            </SortableItem>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

function SortableItem({ id, children }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    position: "relative",
    zIndex: isDragging ? 10 : undefined,
  };

  const handle = (
    <button
      type="button"
      className="adm-handle"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      aria-label="Drag to reorder"
      title="Drag to reorder"
    >
      <i className="fa-solid fa-grip-vertical"></i>
    </button>
  );

  return (
    <div ref={setNodeRef} style={style} className={isDragging ? "is-dragging-wrap" : undefined} data-dragging={isDragging || undefined}>
      {children(handle)}
    </div>
  );
}
